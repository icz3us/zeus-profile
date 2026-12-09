interface ElementSnapshot {
  template: Element;
  top: number;
  bottom: number;
  width: string;
  height: string;
  scrollTop: number;
  scrollLeft: number;
  children: (ElementSnapshot | Node)[];
  atomic: boolean;
}

/** Batch geometry reads once, before creating or inserting any animated bands. */
export function readWindowSnapshot(source: HTMLElement) {
  const read = (element: Element): ElementSnapshot => {
    const bounds = element.getBoundingClientRect();
    const styles = getComputedStyle(element);
    const atomic = element.namespaceURI === "http://www.w3.org/2000/svg";
    const template = element.cloneNode(atomic) as Element;
    template.removeAttribute("id");
    template.removeAttribute("tabindex");
    if (atomic) template.querySelectorAll("[id]").forEach(child => child.removeAttribute("id"));
    return {
      template, top: bounds.top, bottom: bounds.bottom,
      width: styles.width, height: styles.height,
      scrollTop: element.scrollTop, scrollLeft: element.scrollLeft,
      atomic,
      children: atomic ? [] : Array.from(element.childNodes)
        .filter(child => !(child instanceof Element && child.classList.contains("resize-handle")))
        .map(child => child instanceof Element ? read(child) : child.cloneNode(true)),
    };
  };
  const snapshot = read(source);
  const scrollWrites: { element: Element; top: number; left: number }[] = [];

  const cloneBand = (node: ElementSnapshot | Node, top: number, bottom: number): Node => {
    if (node instanceof Node) return node.cloneNode(true);
    const outside = node.bottom < top - 1 || node.top > bottom + 1;
    const element = node.template.cloneNode(node.atomic && !outside) as HTMLElement;
    if (outside) {
      // Keep the original layout box, but not its off-band descendants. This
      // preserves flex/grid flow without copying an entire app forty times.
      Object.assign(element.style, { width: node.width, height: node.height, minHeight: node.height, visibility: "hidden" });
    } else {
      if (!node.atomic) element.append(...node.children.map(child => cloneBand(child, top, bottom)));
      if (node.scrollTop || node.scrollLeft) scrollWrites.push({ element, top: node.scrollTop, left: node.scrollLeft });
    }
    return element;
  };

  return {
    band: (top: number, bottom: number) => cloneBand(snapshot, top, bottom) as HTMLElement,
    restoreScroll: () => {
      // One insertion/layout phase, followed by scroll writes. No query/read
      // cycles inside the per-band construction loop.
      for (const { element, top, left } of scrollWrites) { element.scrollTop = top; element.scrollLeft = left; }
    },
  };
}
