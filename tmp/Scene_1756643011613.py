
# === sceneCraft injected: show errors on screen ===
def _sc_show_errors_on_screen(func):
    def _wrapper(self, *args, **kwargs):
        try:
            return func(self, *args, **kwargs)
        except Exception as _e:
            import traceback
            from manim import Text, FadeIn
            tb = traceback.format_exc()
            body = "
".join(tb.splitlines()[-18:])[:1800]
            title = Text("Try again after some time", font_size=34, color="#f59e0b").move_to([0, 2.8, 0])
            details = Text(body or "Unknown error", font_size=18, color="#ef4444").scale(0.6)
            self.play(FadeIn(title))
            self.play(FadeIn(details))
            self.wait(2)
    return _wrapper
# === end injection ===

import numpy as np
from manim import *

class IdeasShine(Scene):
    @_sc_show_errors_on_screen
    def construct(self):
        # Intro Animation
        title = Tex("From Spark to Shine", font_size=60)
        self.play(Write(title))
        self.wait(2)
        self.play(FadeOut(title))

        # Create the glowing dot
        dot = Dot(color=YELLOW, radius=0.2).set_color(YELLOW)
        dot.set_stroke(YELLOW, width=3)
        dot.set_gloss(1)
        dot.set_shadow(1)

        # Add a pulsing effect
        def update_dot(mob, dt):
            scale_factor = 1 + 0.1 * np.sin(2 * PI * dt)
            mob.scale(scale_factor)

        dot.add_updater(update_dot)
        self.add(dot)
        self.wait(2)

        # Create the lightbulb
        lightbulb = Circle(radius=0.6)  # Replace with your lightbulb SVG file if needed
        lightbulb.set_color(YELLOW).scale(0.7)
        lightbulb.set_gloss(1)
        lightbulb.set_shadow(1)

        # Transform the dot into the lightbulb
        self.play(Transform(dot, lightbulb), run_time=2)
        dot.clear_updaters()
        self.wait(1)

        # Create the text
        text = Tex("Ideas start small...", font_size=48).move_to(UP * 1.5)
        text2 = Tex("...and shine big!", font_size=48).move_to(DOWN * 0.5)

        # Write the text
        self.play(Write(text))
        self.wait(1)
        self.play(Write(text2))
        self.wait(2)

        # Group the objects and fade them out
        group = VGroup(lightbulb, text, text2)
        self.play(FadeOut(group), run_time=1.5)

        # Outro Animation
        outro_text = Tex("The End", font_size=60)
        self.play(Write(outro_text))
        self.wait(2)
        self.play(FadeOut(outro_text))
