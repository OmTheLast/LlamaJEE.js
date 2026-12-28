// Only connect explicit height equations to a vertical flight. Never execute model text.
export function motionGraph(question, text, engine, streaming = false) {
  if (!question || typeof text !== 'string') return null;
  const unsupported = /\b(viscosity|viscous|glycerin[e]?|buoyancy|terminal (?:speed|velocity)|spring|parachute|bounce[sd]?|rebound[s]?)\b/i;
  const flight = /\b(project(?:ed|ile|iles)|launch(?:ed|es)?|thrown|throws?|toss(?:ed|es)?|vertical(?:ly)?|free[- ]?fall|drop(?:ped|s)?|falls?|falling|gravity)\b/i;
  if (!flight.test(question) || unsupported.test(question)) return null;
  if (/\b(drag|air resistance)\b/i.test(question.replace(
    /\b(?:(?:no|ignore|neglect|ignoring|neglecting|negligible|without) (?:the )?(?:drag|air resistance)|(?:drag|air resistance) (?:is (?:negligible|zero|ignored|neglected)|can be neglected))\b/gi, ''))) return null;
  // A valid partial prefix can still turn into another equation before newline.
  const draft = streaming ? text.slice(0, text.lastIndexOf('\n') + 1) : text;
  try {
    const source = engine.extract(draft);
    const scene = engine.scene(source);
    const bodies = scene.paths.map(p => ({
      id: p.id,
      launch: p.start,
      initialHeight: p.height(p.start),
      verticalSpeed: p.velocity(p.start),
      acceleration: 2 * p.c,
      peakTime: p.apex,
      peakHeight: p.top,
      end: p.end,
    }));
    const g = question.match(/\bg\s*=\s*(\d+(?:\.\d+)?)\s*m\s*(?:\/\s*s|s\b)/i);
    if (g && bodies.some(b => Math.abs(Number(g[1]) + b.acceleration) > 0.02)) return null;
    return { source, scene, bodies };
  } catch {
    return null;
  }
}
