import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import { mermaidTheme } from "../utils/mermaidTheme";

type MermaidChartProps = {
  chart: string;
  className?: string;
};

export default function MermaidChart({ chart, className }: MermaidChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [themeChanges, setThemeChanges] = useState(0);

  useEffect(() => {
    const redraw = () => setThemeChanges((count) => count + 1);
    document.addEventListener("themechange", redraw);
    return () => document.removeEventListener("themechange", redraw);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      try {
        // Gantt charts size themselves to the window unless given a width.
        const config = mermaidTheme();
        const useWidth = containerRef.current?.offsetWidth;
        mermaid.initialize({ ...config, gantt: { ...config.gantt, useWidth } });
        const id = `mermaid-gantt-${Math.random().toString(36).slice(2)}`;
        const { svg } = await mermaid.render(id, chart);
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch {
        if (!cancelled && containerRef.current) {
          containerRef.current.textContent = chart;
        }
      }
    };

    render();
    return () => {
      cancelled = true;
    };
  }, [chart, themeChanges]);

  return <div ref={containerRef} className={className} />;
}
