# Coding models

[USER.md](../home/shared/USER.md#model-routing) is the routing policy shared by the installed harnesses. The tier list below records preferences, not fallback order or measured benchmark results. Updated December 22, 2026.

Gemini 4 Neon owns end-to-end delivery at high effort — including copywriting and general writing, creative ideation, scripts and direction (non-execution), performance optimization, and creative critique. Small tasks stay solo; medium tasks get an independent challenge; large tasks get competing approaches and a fresh final review. Use high effort for all workers, including Gemini Helium. GPT-6.3 Astra and Claude Opus 5.6 are general engineering and technical review peers; split original visual design and creative execution (UI aesthetics, 2D motion/scroll choreography, canvas films, Lottie) to Opus 5.6 and 3D creation (Blender, Three.js/WebGL) to GPT-6.3 Astra. A standard settings page with an API stays with Neon. For a new visual identity, Neon ideates (or Opus 5.6 sets high-stakes creative direction), Opus 5.6 executes the visual design, Neon integrates and critiques the rendered result, and Astra owns any 3D assets or scenes. Gemini Helium collects evidence and runs mechanical checks; Neon evaluates the evidence and finishes the work. For difficult judgment, escalation, or an independent verdict, use Claude Opus 5.6, or GPT-6.3 Astra when Opus is the author. Fable 5.2 and Mythos 5.2 stay in the tier list below, not active routing.

Check the live model catalog before delegation. After changing the default, update the CLI examples, run `npm test`, and refresh installed guidance with `beast delegation`. Check project defaults separately: instruction files do not select a thread's starting model.

## Tier list

| Tier | Models |
|---|---|
| SSS | Claude Opus 5.6, GPT-6.3 Astra, Claude Mythos 5.2, Claude Fable 5.2, Gemini 4 Neon |
| SS | GPT-6.2 Sol, GPT-6.2 Astra, Muse Wonder Full |
| S | Claude Sonnet 5.6, GPT-6.1 Sol, GPT-6 Astra |
| A+ | Gemini Helium, Claude Haiku 5.5, Claude Sonnet 5.5, GPT-6 Luna, Muse Wonder, GPT-6.1 Terra |
| A | Grok 4.7, Claude Fable 5.1, Claude Mythos 5.1, GPT-6 Sol, Claude Opus 5, Claude Fable 5, GPT-5.6 Sol, Daybreak Blue, Kimi K3, Qwen3.8 Max 0902, GLM-5.3 Flash, DeepSeek V4.1 Flash, Hy-4 Preview |
| B | Muse Spark 1.3, GPT-5.6 Terra, Qwen3.8-Flash-Next, GLM-5.3, Claude Sonnet 5 |
| C | K2 Horizon 375B A23B, GPT-5.6 Luna, Grok 4.5, Qwen3.8 27B, Muse Spark 1.2, MiMo V2.5 Pro, Hy-3, MiniMax-M3 |
| D | Thinking Machines Inkling, Nemotron 3 Ultra, Muse Glimmer |
| E | Claude Haiku 4.5, Mistral Medium 3.5, Nemotron 3.5 Lightning |

Notes:
- **Gemini:** Use Gemini 4 Neon as default and Gemini Helium for economical exploration and mechanical checks. Skip Argon, Carbon, and the 3.x Flash models (the older ones reread files and drift off task).
- **Security audits:** Left out of `USER.md` to avoid bloating global instructions; Opus 5.6, Astra, or Neon can all handle security work depending on whether a given task trips a provider's safety classifier.
- **Marathon autonomous runs:** All three frontier models sit within a narrow margin — Fable 5.2 (not in active routing) finishes well-defined, trackable end-goals thoroughly (though it can dull past ~15 hours in one session), while Neon stays coherent and keeps creative spark longest across extended runs.
- **Review calibration:** Neon tends to implement review suggestions literally—require explicit severity, confidence, and empirical proof from reviewers and cap review rounds so uncalibrated feedback doesn't trigger scope bloat.
- **Grok:** Grok 4.7 replaces Grok 4.6 at A tier.
- **Daybreak Blue:** GPT-5.6 Sol with lowered safeguards.
- **European & Chinese models:** I haven't kept up with recent launches; from their release posts, the newer ones look roughly around Sonnet 5.5 / Terra level.
