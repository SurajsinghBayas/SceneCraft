from manim import *

class RollingText(Scene):
    def construct(self):
        text = "Create stunning animated explainer videos just by describing what you want."
        text_mob = Text(text, font_size=36)
        text_width = text_mob.width
        frame_width = config.frame_width

        animation_duration = 10

        text_mob.move_to(LEFT * text_width / 2)

        def update_text(mob, alpha):
            mob.move_to(LEFT * text_width / 2 + RIGHT * (text_width + frame_width) * alpha)
            return mob

        rolling_animation = UpdateFromAlphaFunc(text_mob, update_text)

        self.play(Create(text_mob))
        self.wait(0.5)

        self.play(rolling_animation, run_time=animation_duration, rate_func=linear)

        self.wait(1)

        self.play(FadeOut(text_mob))
        self.wait(0.5)
