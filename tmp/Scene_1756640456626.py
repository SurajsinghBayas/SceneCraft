from manim import *

class RollingTriangle(Scene):
    def construct(self):
        # Define the triangle
        triangle = Polygon(
            [0, 0, 0], [1, np.sqrt(3), 0], [0.5, np.sqrt(3)/2, 0],
            color=RED,
            fill_opacity=1
        )
        triangle.set_points_as_corners([
            LEFT, DOWN, UP
        ])
        triangle.scale(2)


        # Define the ground
        ground = Line(LEFT * 7, RIGHT * 7, color=GRAY)

        # Define the initial position of the triangle
        triangle.move_to(LEFT * 5 + DOWN * np.sqrt(3))

        # Define the text
        text = Text("Triangle", color=WHITE)
        text.next_to(triangle, UP)

        # Add the triangle and ground to the scene
        self.add(triangle, ground)

        # Animation parameters
        roll_angle = TAU  # Full rotation for one side to touch the ground
        distance_per_roll = triangle.get_width()  # Adjust based on triangle size
        total_rolls = 5
        total_distance = distance_per_roll * total_rolls
        total_time = 5

        # Animation function
        def roll(mob, alpha):
            current_distance = total_distance * alpha
            num_rolls = current_distance / distance_per_roll
            angle = num_rolls * roll_angle

            mob.become(triangle.copy())
            mob.rotate(angle, about_point=mob.get_anchors()[0])

            mob.move_to(LEFT * 5 + DOWN * np.sqrt(3) + RIGHT * current_distance)
        
            text.become(Text("Triangle", color=WHITE))
            text.next_to(mob, UP)
            
            return mob
            

        # Create the animation
        rolling_animation = UpdateFromAlphaFunc(triangle, roll)

        self.add(text)
        self.play(rolling_animation, run_time=total_time, rate_func=linear)
        self.wait(1)
