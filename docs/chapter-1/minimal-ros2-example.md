# Minimal ROS 2 Example (Conceptual)

## Introduction

This section presents a conceptual example of a minimal ROS 2 system for a humanoid robot. Rather than providing a complete implementation, this example illustrates the fundamental concepts of ROS 2 architecture and how different components interact to create a functioning robotic system.

## System Overview

Our conceptual humanoid robot system consists of three main components:
1. A sensor node that reads joint positions
2. A controller node that processes sensor data and generates movement commands
3. A motor node that executes commands on the physical robot

## Node Definitions

### Joint State Publisher Node

This node simulates reading joint positions from the robot's encoders:

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
import math
import numpy as np

class JointStatePublisher(Node):
    def __init__(self):
        super().__init__('joint_state_publisher')
        self.publisher = self.create_publisher(JointState, '/joint_states', 10)
        timer_period = 0.1  # 10Hz
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.joint_names = [
            'left_hip', 'left_knee', 'left_ankle',
            'right_hip', 'right_knee', 'right_ankle',
            'left_shoulder', 'left_elbow', 'left_wrist',
            'right_shoulder', 'right_elbow', 'right_wrist'
        ]
        self.position = [0.0] * len(self.joint_names)
        self.velocity = [0.0] * len(self.joint_names)
        self.effort = [0.0] * len(self.joint_names)
        self.time = 0.0

    def timer_callback(self):
        msg = JointState()
        msg.name = self.joint_names
        # Simulate some movement
        self.time += 0.1
        for i in range(len(self.joint_names)):
            self.position[i] = 0.5 * math.sin(self.time + i * 0.1)
        
        msg.position = self.position
        msg.velocity = self.velocity
        msg.effort = self.effort
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = 'base_link'
        self.publisher.publish(msg)
```

### Walking Controller Node

This node implements a simple walking gait controller:

```python
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint
import numpy as np

class WalkingController(Node):
    def __init__(self):
        super().__init__('walking_controller')
        self.subscription = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10)
        self.publisher = self.create_publisher(
            JointTrajectory,
            '/joint_trajectory',
            10)
        self.joint_names = [
            'left_hip', 'left_knee', 'left_ankle',
            'right_hip', 'right_knee', 'right_ankle'
        ]
        self.current_positions = {}
        self.walk_phase = 0.0

    def joint_state_callback(self, msg):
        # Store current joint positions
        for name, pos in zip(msg.name, msg.position):
            self.current_positions[name] = pos
        
        # Generate walking command
        self.generate_walk_command()

    def generate_walk_command(self):
        msg = JointTrajectory()
        msg.joint_names = self.joint_names
        
        point = JointTrajectoryPoint()
        # Simple walking pattern
        self.walk_phase += 0.01
        
        # Left leg pattern (opposite of right leg)
        left_hip_pos = 0.2 * math.sin(self.walk_phase)
        left_knee_pos = 0.3 * math.sin(self.walk_phase + 0.5)
        left_ankle_pos = 0.1 * math.sin(self.walk_phase - 0.5)
        
        # Right leg pattern (opposite of left leg)
        right_hip_pos = 0.2 * math.sin(self.walk_phase + math.pi)
        right_knee_pos = 0.3 * math.sin(self.walk_phase + 0.5 + math.pi)
        right_ankle_pos = 0.1 * math.sin(self.walk_phase - 0.5 + math.pi)
        
        point.positions = [left_hip_pos, left_knee_pos, left_ankle_pos,
                          right_hip_pos, right_knee_pos, right_ankle_pos]
        
        # Set timing
        point.time_from_start.sec = 0
        point.time_from_start.nanosec = 100000000  # 100ms
        
        msg.points.append(point)
        self.publisher.publish(msg)
```

### Motor Interface Node

This node simulates sending commands to the robot's motors:

```python
import rclpy
from rclpy.node import Node
from trajectory_msgs.msg import JointTrajectory
from std_msgs.msg import Float64MultiArray

class MotorInterface(Node):
    def __init__(self):
        super().__init__('motor_interface')
        self.subscription = self.create_subscription(
            JointTrajectory,
            '/joint_trajectory',
            self.trajectory_callback,
            10)
        self.motor_publishers = {}
        
        # Create publishers for individual joint control
        joint_names = [
            'left_hip', 'left_knee', 'left_ankle',
            'right_hip', 'right_knee', 'right_ankle'
        ]
        for joint_name in joint_names:
            pub = self.create_publisher(
                Float64MultiArray,
                f'/motors/{joint_name}/position',
                10)
            self.motor_publishers[joint_name] = pub

    def trajectory_callback(self, msg):
        # Extract the first trajectory point
        if len(msg.points) > 0:
            point = msg.points[0]
            # Send position commands to individual motors
            for i, joint_name in enumerate(msg.joint_names):
                if joint_name in self.motor_publishers:
                    cmd_msg = Float64MultiArray()
                    cmd_msg.data = [point.positions[i]]
                    self.motor_publishers[joint_name].publish(cmd_msg)
                    
                    # Log the command
                    self.get_logger().info(
                        f'Setting {joint_name} to {point.positions[i]:.3f}')
```

## Launch File

To run all nodes together, we create a launch file:

```python
from launch import LaunchDescription
from launch_ros.actions import Node

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='humanoid_examples',
            executable='joint_state_publisher',
            name='joint_state_publisher'
        ),
        Node(
            package='humanoid_examples',
            executable='walking_controller',
            name='walking_controller'
        ),
        Node(
            package='humanoid_examples',
            executable='motor_interface',
            name='motor_interface'
        )
    ])
```

## Running the Example

To run this conceptual example:

1. Save each node in separate Python files
2. Create a launch file to run all nodes together
3. Source your ROS 2 environment
4. Run the launch file:

```bash
source install/setup.bash
ros2 launch humanoid_examples walk_demo.launch.py
```

## Visualization

To visualize the robot's movement, you can use RViz:

```bash
ros2 run rviz2 rviz2
```

Then add a RobotModel display and set the Robot Description parameter to your robot's URDF.

## Key Concepts Demonstrated

This example illustrates several important ROS 2 concepts:

1. **Node Communication**: Nodes communicate through topics using standardized message types
2. **Modular Design**: Each node has a specific responsibility and can be developed independently
3. **Message Types**: Different message types (JointState, JointTrajectory) are used for different purposes
4. **Timing**: Proper timing and synchronization between nodes
5. **Launch Files**: How to run multiple nodes together

## Conclusion

This minimal example demonstrates the core concepts of ROS 2 architecture applied to a humanoid robot. While simplified, it shows how different components can work together to create a functioning robotic system. Real humanoid robots would have more complex controllers, additional sensors, and safety systems, but the fundamental communication patterns remain the same.

Understanding this basic architecture is essential for developing more complex humanoid robotics applications with ROS 2.

## References

1. ROS 2 Documentation. (2023). *Creating a Publisher and Subscriber*. Retrieved from https://docs.ros.org/en/rolling/Tutorials/Beginner-CLI-Tools/Creating-A-Publisher-And-Subscriber/Creating-A-Publisher-And-Subscriber-Py.html
2. ROS 2 Control Documentation. (2023). *ROS 2 Control Overview*. Retrieved from https://control.ros.org/