from manim import *

class Scene1(Scene):
    def construct(self):
        text = Text("features", color=SKY_BLUE)
        self.play(Write(text))
        self.wait(1)
