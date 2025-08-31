from manim import *

class ErrorScene(Scene):
    def construct(self):
        title = Text("Try again after some time", font_size=48, color=YELLOW)
        details = Text("Render failed", font_size=28, color=RED).next_to(title, DOWN)
        self.play(Write(title))
        self.play(Write(details))
        self.wait(2)
