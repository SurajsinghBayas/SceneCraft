from manim import *

class BubbleSortExplanation(Scene):
    def construct(self):
        line1 = Text("Bubble Sort: Compare adjacent elements,", font_size=36)
        line2 = Text("swap if out of order. Repeat until sorted.", font_size=36)
        explanation = VGroup(line1, line2).arrange(DOWN, aligned_edge=LEFT, buff=0.5).move_to(ORIGIN)
        self.play(Write(explanation))
        self.wait(3)
