import z from '@deepseek-ai/schemastery';

export const Config = z.object({
  ultraLabel: z.boolean().default(false).volatile(),
  teamButton: z.boolean().default(false).volatile()
});

export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber));
  });
}
