from manim import *

class ComputersCollision(Scene):
    def construct(self):
        # Define colors
        computer_color = BLUE
        final_computer_color = GREEN

        # Define computer objects (simplified rectangles)
        computer1 = Rectangle(width=2, height=1.5, color=computer_color, fill_opacity=1)
        computer2 = Rectangle(width=2, height=1.5, color=computer_color, fill_opacity=1)
        final_computer = Rectangle(width=4, height=2, color=final_computer_color, fill_opacity=1)

        # Position initial computers
        computer1.move_to(LEFT * 3)
        computer2.move_to(RIGHT * 3)
        final_computer.move_to(ORIGIN)

        # Add text labels
        computer1_label = Tex("Computer 1").next_to(computer1, UP)
        computer2_label = Tex("Computer 2").next_to(computer2, UP)
        final_computer_label = Tex("Combined Computer").next_to(final_computer, UP)

        # Initial scene
        self.play(Create(computer1), Create(computer2))
        self.play(Create(computer1_label), Create(computer2_label))
        self.wait(1)

        # Movement animation
        self.play(
            computer1.animate.move_to(LEFT * 1),
            computer2.animate.move_to(RIGHT * 1),
            run_time=2
        )

        # Collision
        self.play(
            Transform(computer1, final_computer.copy().move_to(computer1.get_center())),
            Transform(computer2, final_computer.copy().move_to(computer2.get_center())),
            FadeOut(computer1_label),
            FadeOut(computer2_label),
            run_time=2
        )

        self.remove(computer2)
        self.play(
          Transform(computer1, final_computer.copy().move_to(ORIGIN))
        )
        self.add(final_computer_label)

        # Final scene
        self.wait(2)
        self.play(FadeOut(computer1), FadeIn(final_computer))
        self.play(Write(final_computer_label))
        self.wait(3)

        self.play(FadeOut(final_computer_label), FadeOut(final_computer))
        self.wait(1)
