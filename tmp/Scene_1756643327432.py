from manim import *

class IntroScene(Scene):
    def construct(self):
        title = Tex("What should we craft today?", color=RED, font_size=72)
        self.play(Write(title))
        self.wait(2)
        self.play(FadeOut(title))
        self.wait(1)
