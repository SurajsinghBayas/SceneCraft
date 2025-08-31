from manim import *

class RollingTriangle(Scene):
    def construct(self):
        # Define the triangle
        triangle = RegularPolygon(n=3, start_angle=PI/2, color=BLUE, fill_opacity=0.5)
        triangle.width = 2

        # Define the initial position
        initial_position = LEFT * 4

        # Move the triangle to the initial position
        triangle.move_to(initial_position)

        # Create a tracker for the angle of rotation
        angle = ValueTracker(0)

        # Define the update function for the triangle
        def update_triangle(mob):
            mob.become(RegularPolygon(n=3, start_angle=PI/2, color=BLUE, fill_opacity=0.5))
            mob.width = 2
            mob.rotate(angle.get_value())
            # Calculate the x position based on the angle
            x_position = initial_position[0] + triangle.width * angle.get_value() / (2 * PI/3)
            mob.move_to([x_position, initial_position[1], 0])

        triangle.add_updater(update_triangle)

        # Create the name of the triangle
        triangle_name = Tex("Triangle", color=GREEN)
        triangle_name.move_to(UP * 3)

        # Animation
        self.play(Create(triangle), Write(triangle_name))
        self.wait(1)
        self.play(angle.animate.set_value(2 * PI * 3), run_time=5, rate_func=linear)  # Roll it three times
        self.wait(1)
        self.play(FadeOut(triangle), FadeOut(triangle_name))
        self.wait(1)
