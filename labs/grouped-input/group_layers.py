"""Build local four-position decoder blocks for the pinned 4B browser export."""
import argparse
import copy
from hashlib import sha256
import json
from pathlib import Path

import onnx
from onnx import helper


def name_at(name, position):
    return f"pos{position}_{name}"


def group(model):
    graph = model.graph
    inputs = {arg.name: arg for arg in graph.input}
    if [d.dim_value for d in inputs["hidden"].type.tensor_type.shape.dim] != [1, 1, 2560]:
        raise ValueError("Expected a single-position 4B decoder block")
    state = ({"conv": "conv_out", "state": "state_out"} if "conv" in inputs
             else {"key": "key_out", "value": "value_out"})
    if not state.keys() <= inputs.keys():
        raise ValueError("Unrecognized state inputs")

    fixed = {weight.name for weight in graph.initializer} | {""}
    nodes = []

    def source(name, position):
        # State advances in order even when a projection can run on all four inputs.
        if name in state:
            return name_at(state[name], position - 1) if position else name
        return name if name in fixed else name_at(name, position)

    def split(name, output, axis):
        pieces = [name_at(output, t) for t in range(4)]
        nodes.append(helper.make_node("Split", [name], pieces, axis=axis, num_outputs=4))

    for arg in graph.input:
        if arg.name in state:
            continue
        if arg.name not in ("hidden", "cos", "sin"):
            fixed.add(arg.name)  # Adapter weights shared across the four positions.
            continue
        arg.type.tensor_type.shape.dim[1].dim_value = 4
        split(arg.name, arg.name, 1)

    merged = 0
    for original in graph.node:
        if original.op_type == "Constant":
            nodes.append(original)
            fixed.update(original.output)
            continue
        offset = original.op_type == "MatMul" and original.output[0].endswith("__affine_offset")
        if original.op_type == "MatMulNBits" or offset:
            if len(original.output) != 1 or not set(original.input[1:]) <= fixed:
                raise ValueError("Unexpected projection inputs")
            stem = f"combined{merged}"
            merged += 1
            parts = [source(original.input[0], t) for t in range(4)]
            nodes.append(helper.make_node("Concat", parts, [stem], axis=0))
            node = copy.deepcopy(original)
            node.input[0] = stem
            node.output[0] = stem + "_out"
            node.name = stem + "_mul"
            nodes.append(node)
            split(node.output[0], original.output[0], 0)
            continue
        for t in range(4):
            node = copy.deepcopy(original)
            node.name = name_at(node.name, t) if node.name else ""
            node.input[:] = [source(x, t) for x in node.input]
            node.output[:] = [name_at(x, t) for x in node.output]
            nodes.append(node)

    for output in graph.output:
        if output.name == "hidden_out":
            output.type.tensor_type.shape.dim[1].dim_value = 4
            parts = [name_at(output.name, t) for t in range(4)]
            nodes.append(helper.make_node("Concat", parts, [output.name], axis=1))
        elif output.name in state.values():
            nodes.append(helper.make_node("Identity", [name_at(output.name, 3)], [output.name]))
        else:
            raise ValueError("Unexpected output")

    # Keep the dependency order of state updates and independent projections.
    available = {w.name for w in graph.initializer} | set(inputs) | {""}
    del graph.node[:]
    del graph.value_info[:]
    while nodes:
        pending = []
        for node in nodes:
            if set(node.input) <= available:
                graph.node.append(node)
                available.update(node.output)
            else:
                pending.append(node)
        if len(pending) == len(nodes):
            raise ValueError("Unresolved decoder dependency")
        nodes = pending

    for output in state.values():
        for t in range(1, 4):
            previous = name_at(output, t - 1)
            if not any(previous in n.input and any(o.startswith(f"pos{t}_") for o in n.output)
                       for n in graph.node):
                raise ValueError(f"Missing state edge for {output} at position {t}")
    onnx.checker.check_model(model)
    return model


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("package", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    manifest = json.loads((args.package / "manifest.json").read_text())
    if manifest["revision"] != "0e7ffd5c629ef7719d4cbc04069232580bfa9d9c":
        raise ValueError("Unexpected model revision")
    args.destination.mkdir(parents=True, exist_ok=False)
    entries = {}
    for i in range(32):
        src = args.package / f"layer-{i:02d}.onnx"
        if sha256(src.read_bytes()).hexdigest() != manifest["artifacts"][src.name]["sha256"]:
            raise ValueError(f"Digest mismatch for {src.name}")
        target = args.destination / f"four-{i}.onnx"
        onnx.save(group(onnx.load(str(src), load_external_data=False)), str(target))
        entries[target.name] = sha256(target.read_bytes()).hexdigest()
        print(target.name, flush=True)
    (args.destination / "grouped-digests.json").write_text(json.dumps(entries, indent=2))


if __name__ == "__main__":
    main()
