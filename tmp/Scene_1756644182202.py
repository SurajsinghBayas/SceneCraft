from manim import *

class SceneCraftText(Scene):
    def construct(self):
        # Create the SceneCraft text
        scene_craft_text = Tex("SceneCraft", font_size=96)
        scene_craft_text.set_color_by_gradient(BLUE, GREEN)

        # Initial appearance animation
        self.play(Write(scene_craft_text))
        self.wait(2)

        # Fade out animation
        self.play(FadeOut(scene_craft_text))
        self.wait(1)
