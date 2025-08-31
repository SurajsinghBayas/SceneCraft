from manim import *

class Scene1(Scene):
    def construct(self):
        text = Text("features", color="#87CEEB")
        self.play(Write(text))
        self.wait(1)
