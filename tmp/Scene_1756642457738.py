from manim import *

class LightbulbIdea(Scene):
    def construct(self):
        # Intro
        title = Tex("Small Ideas, Big Shine", font_size=48, color=YELLOW)
        self.play(Write(title))
        self.wait(2)
        self.play(FadeOut(title))

        # Glowing Dot
        dot = Dot(color=YELLOW, radius=0.2).set_color(YELLOW).set_stroke(YELLOW, width=3)
        dot.set_fill(YELLOW, opacity=1)
        self.play(Create(dot))
        self.wait(0.5)

        # Lightbulb
        lightbulb = SVGMobject("lightbulb.svg").scale(0.8).move_to(ORIGIN)
        lightbulb.set_fill(YELLOW, opacity=1)
        lightbulb.set_stroke(YELLOW, width=2)

        # Animation
        self.play(Transform(dot, lightbulb, run_time=2))
        self.wait()

        # Text
        text = Tex("Ideas start small...", font_size=42)
        text.next_to(lightbulb, UP, buff=0.5)
        text2 = Tex("and shine big!", font_size=42)
        text2.next_to(text, DOWN, buff=0.2)
        text_group = VGroup(text, text2)

        self.play(Write(text_group, run_time=3))
        self.wait(3)

        # Fade Out
        self.play(FadeOut(lightbulb, text_group))
        self.wait(1)
