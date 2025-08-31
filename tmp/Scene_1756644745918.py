from manim import *

class RollingAnimation(Scene):
    def construct(self):
        title = Tex("Rolling Animation", font_size=48)
        self.play(Write(title))
        self.wait(1)
        self.play(FadeOut(title))

        text = Tex("Rolling Text", font_size=60, color=BLUE)
        self.add(text)

        def rolling_animation(mob, start_x, end_x, duration):
            mob.move_to(start_x * RIGHT)
            return mob.animate(run_time=duration).move_to(end_x * RIGHT)

        start_x = 6
        end_x = -6
        duration = 5

        self.play(rolling_animation(text, start_x, end_x, duration))
        self.wait(1)

        start_x, end_x = -6, 6
        self.play(rolling_animation(text, start_x, end_x, duration))
        self.wait(1)

        self.play(FadeOut(text))
        self.wait(1)
