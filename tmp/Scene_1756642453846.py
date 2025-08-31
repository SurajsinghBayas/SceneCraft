from manim import *

class IdeasShineBig(Scene):
    def construct(self):
        # Intro animation
        title = Tex("Ideas Start Small...", font_size=60, color=YELLOW)
        subtitle = Tex("...and Shine Big!", font_size=60, color=BLUE)
        group = VGroup(title, subtitle).arrange(DOWN)
        self.play(Write(title))
        self.wait(0.5)
        self.play(Write(subtitle))
        self.wait(2)
        self.play(FadeOut(group))

        # Glowing Dot
        dot = Dot(color=YELLOW, radius=0.15).set_color(YELLOW).set_fill(YELLOW, opacity=1)
        dot.set_stroke(WHITE, width=1)
        self.play(Create(dot))
        self.wait(0.5)

        # Lightbulb
        lightbulb = SVGMobject("lightbulb.svg", fill_color=YELLOW, fill_opacity=1, stroke_width=1).scale(1.5)
        lightbulb.set_color(YELLOW)

        # Transform
        self.play(Transform(dot, lightbulb), run_time=2)
        self.wait(1)

        # Text
        text = Tex("Ideas start small...", font_size=48).move_to(UP * 2)
        text2 = Tex("...and shine big!", font_size=48).next_to(text, DOWN)
        self.play(Write(text))
        self.play(Write(text2))
        self.wait(2)

        # Outro animation
        self.play(FadeOut(dot, text, text2))
        self.wait(1)
