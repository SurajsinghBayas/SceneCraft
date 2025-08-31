from manim import *

class Collision(Scene):
    def construct(self):
        # Create two computers
        computer1 = SVGMobject("computer.svg")  # Replace with your own SVG file
        computer2 = SVGMobject("computer.svg")  # Replace with your own SVG file

        # Set positions and scales
        computer1.scale(0.5).to_edge(LEFT, buff=1)
        computer2.scale(0.5).to_edge(RIGHT, buff=1)

        # Create labels
        label1 = Text("Computer 1", font_size=24).next_to(computer1, UP)
        label2 = Text("Computer 2", font_size=24).next_to(computer2, UP)

        # Add computers and labels to the scene
        self.play(Create(computer1), Create(computer2), Write(label1), Write(label2))
        self.wait(1)

        # Move computers towards the center
        self.play(
            computer1.animate.shift(RIGHT * 3),
            computer2.animate.shift(LEFT * 3),
            run_time=2
        )

        self.wait(0.5)

        # Transform into a single computer
        merged_computer = SVGMobject("computer.svg").scale(0.7)  # Replace with your own SVG file
        merged_computer.move_to(ORIGIN)
        merged_label = Text("Merged Computer", font_size=24).next_to(merged_computer, UP)

        self.play(
            Transform(VGroup(computer1, computer2), merged_computer),
            Transform(VGroup(label1, label2), merged_label),
            run_time=2
        )

        self.wait(1)

        # Show a text explaining the collision
        explanation = Text("Collision: Two become one!", font_size=36).to_edge(DOWN)
        self.play(Write(explanation))
        self.wait(2)
