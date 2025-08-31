from manim import *

class SceneCraftText(Scene):
    def construct(self):
        # Create the text "SceneCraft"
        text = Text("SceneCraft", font_size=72, color=BLUE)

        # Animate the text appearing
        self.play(Write(text))
        self.wait(2)

        # Fade out the text
        self.play(FadeOut(text))
        self.wait(1)
