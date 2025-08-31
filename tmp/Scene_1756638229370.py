```python
from manim import *

class ComputerCollision(Scene):
    def construct(self):
        # Define colors
        computer_color = BLUE
        collision_color = RED

        # Define computer shapes
        computer1 = Rectangle(width=2, height=1.5, color=computer_color, fill_opacity=1).shift(LEFT * 3)
        screen1 = Rectangle(width=1.5, height=1, color=WHITE, fill_opacity=1).move_to(computer1.get_center() + UP * 0.2)
        computer2 = Rectangle(width=2, height=1.5, color=computer_color, fill_opacity=1).shift(RIGHT * 3)
        screen2 = Rectangle(width=1.5, height=1, color=WHITE, fill_opacity=1).move_to(computer2.get_center() + UP * 0.2)

        # Create labels
        label1 = Tex("Computer 1").next_to(computer1, DOWN)
        label2 = Tex("Computer 2").next_to(computer2, DOWN)

        # Initial arrangement
        self.play(Create(computer1), Create(screen1), Create(label1))
        self.play(Create(computer2), Create(screen2), Create(label2))
        self.wait(1)

        # Define collision point
        collision_point = ORIGIN

        # Move computers towards the collision point
        self.play(
            computer1.animate.move_to(collision_point + LEFT * 0.5),
            screen1.animate.move_to(collision_point + LEFT * 0.5 + UP * 0.2),
            label1.animate.move_to(collision_point + LEFT * 0.5 + DOWN * 1.7),
            computer2.animate.move_to(collision_point + RIGHT * 0.5),
            screen2.animate.move_to(collision_point + RIGHT * 0.5 + UP * 0.2),
            label2.animate.move_to(collision_point + RIGHT * 0.5 + DOWN * 1.7),
            run_time=2
        )

        # Show collision effect
        collision_circle = Circle(radius=0.75, color=collision_color, fill_opacity=0.8).move_to(collision_point)
        self.play(Create(collision_circle))
        self.wait(0.5)

        # Create resulting computer
        resulting_computer = Rectangle(width=2.5, height=2, color=computer_color, fill_opacity=1).move_to(collision_point)
        resulting_screen = Rectangle(width=2, height=1.5, color=WHITE, fill_opacity=1).move_to(resulting_computer.get_center() + UP * 0.3)
        resulting_label = Tex("Resulting Computer").next_to(resulting_computer, DOWN)

        # Transform collision into the resulting computer
        self.play(
            Transform(computer1, resulting_computer.copy().shift(LEFT*0.2)),
            Transform(screen1, resulting_screen.copy().shift(LEFT*0.2)),
            Transform(label1, resulting_label.copy().shift(LEFT*0.2)),
            Transform(computer2, resulting_computer.copy().shift(RIGHT*0.2)),
            Transform(screen2, resulting_screen.copy().shift(RIGHT*0.2)),
            Transform(label2, resulting_label.copy().shift(RIGHT*0.2)),
            FadeOut(collision_circle),
            run_time=2
        )
        self.play(
            computer1.animate.move_to(collision_point),
            screen1.animate.move_to(collision_point + UP * 0.3),
            label1.animate.move_to(collision_point + DOWN * 2.2)
        )
        self.play(
            FadeOut(computer2),
            FadeOut(screen2),
            FadeOut(label2)
        )

        # Final arrangement
        self.wait(2)
```