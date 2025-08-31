from manim import *

class IdeasScene(Scene):
    def construct(self):
        # Intro
        title = Tex("Small Ideas, Big Impact", font_size=48)
        self.play(Write(title))
        self.wait(2)
        self.play(FadeOut(title))

        # Create a glowing dot
        dot = Dot(color=YELLOW, radius=0.2).set_z_index(1)
        dot.set_color(color=YELLOW)
        dot.set_shade_in_3d(True)

        glow = Circle(radius=0.5, color=YELLOW, fill_opacity=0.2).move_to(dot.get_center())
        self.play(Create(dot), Create(glow))
        self.wait(1)

        # Transform the dot into a lightbulb
        lightbulb = SVGMobject("lightbulb.svg", fill_color=YELLOW, fill_opacity=1, stroke_width=0).scale(0.7)
        lightbulb.set_color(color=YELLOW)

        self.play(
            Transform(dot, lightbulb),
            FadeOut(glow)
        )
        self.wait(1)

        # Add text
        text = Tex("Ideas start small...", font_size=40).to_edge(UP)
        text2 = Tex("...and shine big!", font_size=40).next_to(text, DOWN)
        self.play(Write(text))
        self.play(Write(text2))
        self.wait(3)

        # Outro - Fade out everything
        self.play(
            FadeOut(dot),
            FadeOut(text),
            FadeOut(text2)
        )
        self.wait(1)
