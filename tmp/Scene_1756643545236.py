from manim import *

class MyScene(Scene):
    def construct(self):
        text = Text("What should we craft today?", color=PINK, font_size=48)
        self.play(Write(text))
        self.wait(2)
        self.play(FadeOut(text))
        self.wait(1)
