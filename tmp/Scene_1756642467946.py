from manim import *

class IdeaToLightbulb(Scene):
    def construct(self):
        # Glowing Dot
        dot = Dot(color=YELLOW, radius=0.2).set_glow(sigma=2)
        self.play(Create(dot))
        self.wait(0.5)

        # Lightbulb
        lightbulb = SVGMobject("lightbulb.svg", fill_color=YELLOW, fill_opacity=1, stroke_width=0)
        lightbulb.scale(0.7)

        # Transform Dot into Lightbulb
        self.play(Transform(dot, lightbulb, run_time=2))
        self.wait(1)

        # Text
        text1 = Tex("Ideas start small...", font_size=48)
        text2 = Tex("...and shine big!", font_size=48)
        text1.next_to(lightbulb, UP, buff=0.5)
        text2.next_to(lightbulb, DOWN, buff=0.5)

        # Display Text
        self.play(Write(text1))
        self.wait(1)
        self.play(Write(text2))
        self.wait(2)

        # Fade Out
        self.play(FadeOut(dot, text1, text2))
        self.wait(0.5)
