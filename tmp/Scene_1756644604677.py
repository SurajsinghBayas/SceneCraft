from manim import *

class SceneCraftText(Scene):
    def construct(self):
        text = Text("SceneCraft", font_size=72)
        self.play(Write(text))
        self.wait(2)
        self.play(FadeOut(text))
        self.wait(1)
