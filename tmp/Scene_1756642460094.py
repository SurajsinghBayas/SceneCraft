from manim import *

class IdeasScene(Scene):
    def construct(self):
        # Intro animation
        title = Tex("Small Ideas, Big Impact", font_size=48)
        self.play(Write(title), run_time=2)
        self.wait()
        self.play(FadeOut(title))

        # Glowing dot
        dot = Dot(color=YELLOW, radius=0.1).set_color(YELLOW)
        dot.set_stroke(WHITE, width=2)
        dot.glow_factor = 2  # Example of a custom attribute for glow effect

        self.play(Create(dot))
        self.wait(0.5)

        # Lightbulb
        lightbulb = SVGMobject("lightbulb.svg", fill_color=YELLOW, fill_opacity=1)
        lightbulb.set_stroke(WHITE, width=1)
        lightbulb.scale(0.8)
        lightbulb.move_to(dot.get_center())

        # Text
        text = Tex("Ideas start small...", font_size=36)
        text.next_to(lightbulb, UP)
        text2 = Tex("...and shine big!", font_size=36)
        text2.next_to(lightbulb, DOWN)

        # Transformation
        self.play(Transform(dot, lightbulb), Write(text), Write(text2), run_time=2)
        self.wait(2)

        # Outro
        self.play(FadeOut(dot, lightbulb, text, text2))
        self.wait(1)
