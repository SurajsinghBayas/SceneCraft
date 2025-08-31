from manim import *

class LightbulbIdea(Scene):
    def construct(self):
        self.camera.background_color = BLACK

        # Initial glowing dot
        dot = Dot(color=YELLOW, radius=0.2).set_fill(YELLOW, opacity=1)
        dot.set_color(YELLOW)

        self.play(Create(dot))
        self.wait(0.5)

        # Lightbulb shape
        bulb = SVGMobject("lightbulb.svg", fill_color=YELLOW, color=YELLOW).scale(1.5)  # Assuming lightbulb.svg is in the same directory

        # Transform dot into lightbulb
        self.play(Transform(dot, bulb, rate_func=smooth))
        self.wait(1)

        # Text
        text1 = Tex("Ideas start small...", font_size=48, color=WHITE).to_edge(UP)
        text2 = Tex("and shine big!", font_size=48, color=WHITE).next_to(text1, DOWN)
        
        self.play(Write(text1))
        self.play(Write(text2))
        self.wait(2)

        # Glow effect
        bulb.set_color(YELLOW)
        bulb.set_fill(YELLOW, opacity=1)

        self.play(
            bulb.animate.set_color(GOLD).set_fill(GOLD, opacity=1),
            rate_func=there_and_back,
            run_time=2
        )

        self.wait(2)

        # Fade out
        self.play(FadeOut(dot, text1, text2))
        self.wait(0.5)
