from manim import *

class SceneCraft(Scene):
    def construct(self):
        title = Tex("SceneCraft", font_size=48)
        self.play(Write(title))
        self.wait(2)
        self.play(FadeOut(title))
