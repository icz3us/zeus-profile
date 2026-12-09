"use client";

import { AnimatedHeading } from "./Editorial";

import { CATEGORIES } from "@/lib/portfolio";

export function SkillsIndex() {

  return (
    <section id="skills" className="skills-section folio-section">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedHeading>Skills &<span className="outline-type"> tools.</span></AnimatedHeading>

        <div className="skills-grid">
          {CATEGORIES.map((cat) => (
            <div
              key={cat.id}
               className="skill-category-card bg-[#0c0d0e] border border-[#25282e] p-6 grid grid-rows-subgrid row-span-4 hover:border-[#7aa287] transition-colors"
            >
              <div className="contents">
                <div className="flex items-center justify-between font-mono text-xs text-[#7aa287] pb-3 border-b border-[#25282e]">
                  <span className="text-xl font-bold">{cat.num}</span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#edece6] tracking-wide uppercase">
                  {cat.name}
                </h3>

                <p className="font-sans text-xs text-[#646872] leading-relaxed">
                  {cat.summary}
                </p>

                <div className="space-y-3 font-mono text-xs">
                  {cat.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2 min-h-12 flex items-center bg-[#141618] border border-[#25282e] hover:border-[#7aa287] hover:bg-[#1a1d20] transition-all cursor-default group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[#edece6] group-hover:text-[#7aa287] font-semibold transition-colors">
                          {item.name}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
