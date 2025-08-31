from manim import *

class IdeasAndLightbulbs(Scene):
    def construct(self):
        # Intro text
        title = Tex("Ideas start small...", font_size=48)
        title.to_edge(UP)
        self.play(Write(title))
        self.wait(1)

        # Glowing Dot
        glowing_dot = Dot(color=YELLOW, radius=0.15).set_shade_in_3d()
        glowing_dot.add_updater(lambda obj, dt: obj.rotate(dt * 0.5))
        self.play(Create(glowing_dot))
        self.wait(1)

        # Lightbulb
        lightbulb = SVGMobject("lightbulb.svg", fill_color=YELLOW, fill_opacity=1, stroke_color=WHITE, stroke_width=2)
        lightbulb.scale(0.75)

        # Transform Dot into Lightbulb
        self.play(Transform(glowing_dot, lightbulb), run_time=2)
        self.wait(1)

        # Text below the lightbulb
        subtitle = Tex("...and shine big!", font_size=48)
        subtitle.next_to(lightbulb, DOWN, buff=0.5)
        self.play(Write(subtitle))
        self.wait(2)

        # Fade Out
        self.play(FadeOut(title, lightbulb, subtitle))
        self.wait(1)

# Use the following line to create the lightbulb.svg file:
# manim -pql lightbulb_animation.py IdeasAndLightbulbs
#
# create lightbulb.svg with Inkscape
# 1. Create a circle with fill color yellow and stroke color white
# 2. Create a base below the circle
# 3. Save the file as lightbulb.svg
