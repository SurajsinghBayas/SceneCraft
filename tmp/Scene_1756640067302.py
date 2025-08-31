from manim import *

class ComputerCollision(Scene):
    def construct(self):
        # Define colors
        computer_color = BLUE
        collision_color = RED
        result_color = GREEN

        # Create computer objects
        computer1 = Rectangle(width=2, height=1.5, color=computer_color, fill_opacity=1).shift(LEFT * 3)
        computer2 = Rectangle(width=2, height=1.5, color=computer_color, fill_opacity=1).shift(RIGHT * 3)

        computer1_text = Tex("Computer 1", color=WHITE).scale(0.7).move_to(computer1.get_center())
        computer2_text = Tex("Computer 2", color=WHITE).scale(0.7).move_to(computer2.get_center())

        # Create an arrow indicating movement
        arrow1 = Arrow(computer1.get_right(), ORIGIN, buff=0.5)
        arrow2 = Arrow(computer2.get_left(), ORIGIN, buff=0.5)

        # Display initial state
        self.play(Create(computer1), Create(computer2), Create(computer1_text), Create(computer2_text))
        self.wait(0.5)
        self.play(Create(arrow1), Create(arrow2))
        self.wait(0.5)

        # Move computers towards the center
        self.play(
            computer1.animate.move_to(LEFT * 0.5),
            computer2.animate.move_to(RIGHT * 0.5),
            arrow1.animate.become(VMobject()), #Remove arrow
            arrow2.animate.become(VMobject()), #Remove arrow
            computer1_text.animate.move_to(computer1.get_center()),
            computer2_text.animate.move_to(computer2.get_center()),

            run_time=1
        )
        self.wait(0.5)

        # Collision effect
        collision_circle = Circle(radius=1.5, color=collision_color, fill_opacity=0.5).move_to(ORIGIN)
        collision_text = Tex("Collision!", color=WHITE).move_to(ORIGIN)

        self.play(Create(collision_circle), Write(collision_text))
        self.wait(0.5)

        # Combine computers into one
        combined_computer = Rectangle(width=3, height=1.5, color=result_color, fill_opacity=1).move_to(ORIGIN).shift(DOWN * 2)
        combined_computer_text = Tex("Combined Computer", color=WHITE).scale(0.7).move_to(combined_computer.get_center())

        self.play(
            Transform(computer1, combined_computer),
            Transform(computer2, combined_computer),
            Transform(computer1_text, combined_computer_text),
            Transform(computer2_text, combined_computer_text),
            FadeOut(collision_circle),
            FadeOut(collision_text)
        )

        self.wait(2)
