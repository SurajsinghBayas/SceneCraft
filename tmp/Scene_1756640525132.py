from manim import *

class RollingTriangle(Scene):
    def construct(self):
        triangle = RegularPolygon(n=3, start_angle=PI/2, color=BLUE, fill_opacity=0.5)
        triangle.scale(2)
        triangle.move_to(LEFT * 5 + DOWN * 2)

        dot = Dot(point=triangle.get_vertices()[0], color=RED)

        circumcircle = Circle(radius=triangle.side_length / np.sqrt(3), color=GREEN)
        circumcircle.move_to(triangle.get_center())
        
        self.add(triangle, dot)

        def update_triangle(mob, alpha):
            angle = alpha * 2 * PI
            mob.become(RegularPolygon(n=3, start_angle=PI/2 + angle, color=BLUE, fill_opacity=0.5))
            mob.scale(2)
            
            
            start_x = -5
            circumradius = triangle.side_length / np.sqrt(3)
            x_position = start_x + 3 * circumradius * angle
            mob.move_to(RIGHT * x_position + DOWN * 2)
            return mob

        rolling_animation = UpdateFromAlphaFunc(triangle, update_triangle)
        self.play(rolling_animation, run_time=5, rate_func=linear)
        self.wait(1)
