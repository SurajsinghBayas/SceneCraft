from manim import *

class LightbulbIdea(Scene):
    def construct(self):
        # Introduction
        title = Tex("From Spark to Lightbulb", font_size=60)
        self.play(Write(title))
        self.wait(2)
        self.play(FadeOut(title))

        # Glowing dot
        dot = Dot(color=YELLOW, radius=0.2).set_z_index(1)
        dot.set(fill_opacity=1)
        glow = GlowDot(dot, color=YELLOW, glow_radius_factor=1.5, n_dots=20)
        self.add(dot, glow)

        self.play(dot.animate.scale(2).set_color(YELLOW),
                  glow.animate.scale(2).set_color(YELLOW))
        self.wait(1)

        # Lightbulb
        lightbulb = SVGMobject("lightbulb.svg", fill_color=YELLOW, fill_opacity=1, stroke_color=BLACK, stroke_width=2)  # Replace with your SVG file
        lightbulb.scale(0.7).move_to(dot.get_center())

        # Transform
        self.play(Transform(dot, lightbulb), FadeOut(glow), run_time=2)
        self.wait(1)

        # Text
        text = Tex("Ideas start small...", font_size=40)
        text.next_to(lightbulb, UP, buff=0.5)
        text2 = Tex("...and shine big!", font_size=40)
        text2.next_to(lightbulb, DOWN, buff=0.5)

        self.play(Write(text))
        self.play(Write(text2))
        self.wait(3)

        # Final fade out
        self.play(FadeOut(lightbulb, text, text2))
        self.wait(1)

class GlowDot(VGroup):
    def __init__(self, dot, color=YELLOW, glow_radius_factor=1.5, n_dots=20, **kwargs):
        super().__init__(**kwargs)
        self.dot = dot
        self.color = color
        self.glow_radius_factor = glow_radius_factor
        self.n_dots = n_dots
        self.dots = VGroup()
        for i in range(self.n_dots):
            angle = i * 2 * PI / self.n_dots
            x = self.dot.get_x() + self.dot.width * self.glow_radius_factor * np.cos(angle) / 2
            y = self.dot.get_y() + self.dot.height * self.glow_radius_factor * np.sin(angle) / 2
            glow_dot = Dot(point=[x, y, 0], radius=0.05, color=self.color)
            self.dots.add(glow_dot)

        self.add(self.dots)
