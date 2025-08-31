from manim import *

class RollingTriangle(Scene):
    def construct(self):
        # Define the initial triangle
        triangle = RegularPolygon(n=3, start_angle=PI/2, color=BLUE, fill_opacity=0.5)
        triangle.scale(1.5)
        triangle.move_to(LEFT * 4)
        self.triangle = triangle

        # Define the first vertex of the triangle (point of rotation)
        vertex_1 = triangle.get_vertices()[0]
        self.vertex_1 = vertex_1

        # Create a dot at the first vertex
        dot_1 = Dot(point=vertex_1, color=RED)
        self.dot_1 = dot_1

        # Group the triangle and dot
        group = VGroup(triangle, dot_1)

        # Add the initial group to the scene
        self.add(group)

        # Define the first rotation angle
        angle1 = -2*PI/3
        # Animation for the first rotation
        rotate_action1 = Rotate(group, angle=angle1, about_point=vertex_1)

        # First rotation
        self.play(rotate_action1, run_time=2)
        self.wait(0.5)

        # Update the vertex and dot position
        vertex_2 = triangle.get_vertices()[1]
        dot_2 = Dot(point=vertex_2, color=RED)
        self.add(dot_2)
        self.remove(dot_1)

        #Second rotation
        angle2 = -2*PI/3
        rotate_action2 = Rotate(group, angle=angle2, about_point=vertex_2)

        self.play(rotate_action2, run_time=2)
        self.wait(0.5)

        # Update the vertex and dot position
        vertex_3 = triangle.get_vertices()[2]
        dot_3 = Dot(point=vertex_3, color=RED)
        self.add(dot_3)
        self.remove(dot_2)

        #Third rotation
        angle3 = -2*PI/3
        rotate_action3 = Rotate(group, angle=angle3, about_point=vertex_3)

        self.play(rotate_action3, run_time=2)
        self.wait(0.5)

        # Final state
        self.wait(1)
