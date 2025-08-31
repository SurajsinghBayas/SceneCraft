from manim import *

class LightbulbIdea(Scene):
    def construct(self):
        self.camera.background_color = BLACK

        # Initial glowing dot
        dot = Dot(color=YELLOW, radius=0.2).set_z_index(1)
        dot.set_color(YELLOW)
        dot.set_stroke(WHITE, width=2)
        dot.set_fill(YELLOW, opacity=1)

        # Lightbulb
        lightbulb = SVGMobject("lightbulb.svg", fill_color=YELLOW, stroke_color=WHITE, stroke_width=2).scale(0.75).set_z_index(0)
        lightbulb.set_fill(YELLOW, opacity=1)
        lightbulb.set_stroke(WHITE, width=2)

        # Text
        text1 = Tex("Ideas start small...", font_size=48, color=WHITE).to_edge(UP)
        text2 = Tex("...and shine big!", font_size=48, color=WHITE).to_edge(DOWN)

        # Intro animation
        self.play(FadeIn(text1))
        self.wait(1)
        self.play(Create(dot))
        self.wait(1)

        # Transformation
        self.play(Transform(dot, lightbulb), run_time=2)
        self.wait(1)

        # Text animation
        self.play(FadeIn(text2))
        self.wait(2)

        # Outro animation
        self.play(FadeOut(dot, lightbulb, text1, text2))
        self.wait(1)
