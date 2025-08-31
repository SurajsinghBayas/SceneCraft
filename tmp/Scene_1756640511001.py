from manim import *

class RollingTriangle(Scene):
    def construct(self):
        # Define the triangle
        triangle = RegularPolygon(n=3, start_angle=PI/2, color=BLUE, fill_opacity=0.5)
        triangle.width = 2

        # Define the initial position of the triangle
        initial_position = LEFT * 3
        triangle.move_to(initial_position)

        # Create a path for the triangle to roll along (a horizontal line)
        path = Line(LEFT * 3, RIGHT * 3)

        # Number of rotations
        num_rotations = 2

        # Calculate the total distance the triangle will travel
        circumference = triangle.get_perimeter()
        total_distance = circumference * num_rotations

        # Calculate the duration of the animation based on distance and speed
        animation_duration = 5  # Adjust for desired speed
        animation_rate = total_distance / animation_duration

        # Create an animation group to roll the triangle
        animations = []

        # Roll animation
        animations.append(
            triangle.animate(rate_func=linear).move_along_path(path, rate=animation_rate)
        )

        # Rotation animation
        animations.append(
            triangle.animate(rate_func=linear).rotate(
                -2 * PI * num_rotations, about_point=triangle.get_center(),
                rate=animation_rate
            )
        )

        # Add initial triangle
        self.add(triangle.copy().move_to(initial_position))

        # Play animation
        self.play(*animations, run_time=animation_duration)
        self.wait(1)
