# Python Agents and ROS 2 (rclpy)

## Introduction to rclpy

rclpy is the Python client library for ROS 2, providing Python bindings for the ROS 2 middleware. It allows Python developers to create ROS 2 nodes, publish and subscribe to topics, provide and call services, and work with actions. This makes Python a powerful language for developing robotic applications, especially for rapid prototyping and AI/ML integration.

## Setting Up rclpy

### Installation

rclpy is typically installed as part of a ROS 2 distribution. To use it in your Python projects, you need to source your ROS 2 installation:

```bash
source /opt/ros/humble/setup.bash  # Replace 'humble' with your ROS 2 distribution
```

### Basic Imports

```python
import rclpy
from rclpy.node import Node
```

## Creating a Node

### Basic Node Structure

```python
import rclpy
from rclpy.node import Node

class MyRobotNode(Node):
    def __init__(self):
        super().__init__('my_robot_node')
        # Node initialization code goes here
        
def main(args=None):
    rclpy.init(args=args)
    node = MyRobotNode()
    
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()

if __name__ == '__main__':
    main()
```

### Node Lifecycle

1. **Initialization**: Call `rclpy.init()` to initialize the ROS 2 client library
2. **Node Creation**: Instantiate your custom node class
3. **Spinning**: Use `rclpy.spin()` to keep the node running and processing callbacks
4. **Cleanup**: Destroy the node and shutdown the client library

## Publishing to Topics

### Creating a Publisher

```python
from std_msgs.msg import String

class TalkerNode(Node):
    def __init__(self):
        super().__init__('talker')
        self.publisher = self.create_publisher(String, 'chatter', 10)
        timer_period = 0.5  # seconds
        self.timer = self.create_timer(timer_period, self.timer_callback)
        self.i = 0

    def timer_callback(self):
        msg = String()
        msg.data = f'Hello World: {self.i}'
        self.publisher.publish(msg)
        self.get_logger().info(f'Publishing: "{msg.data}"')
        self.i += 1
```

### Key Points About Publishers

- Publishers are created using `self.create_publisher(message_type, topic_name, qos_profile)`
- The third parameter is the QoS profile (queue size in this example)
- Publishers can be created in the constructor or elsewhere in the node

## Subscribing to Topics

### Creating a Subscriber

```python
from std_msgs.msg import String

class ListenerNode(Node):
    def __init__(self):
        super().__init__('listener')
        self.subscription = self.create_subscription(
            String,
            'chatter',
            self.listener_callback,
            10)
        self.subscription  # prevent unused variable warning

    def listener_callback(self, msg):
        self.get_logger().info(f'I heard: "{msg.data}"')
```

### Key Points About Subscribers

- Subscribers are created using `self.create_subscription(message_type, topic_name, callback, qos_profile)`
- The callback function is called whenever a new message arrives
- The callback receives the message as its parameter

## Working with Services

### Creating a Service Server

```python
from example_interfaces.srv import AddTwoInts

class MinimalService(Node):
    def __init__(self):
        super().__init__('minimal_service')
        self.srv = self.create_service(AddTwoInts, 'add_two_ints', self.add_two_ints_callback)

    def add_two_ints_callback(self, request, response):
        response.sum = request.a + request.b
        self.get_logger().info(f'Returning: {response.sum}')
        return response
```

### Calling a Service

```python
from example_interfaces.srv import AddTwoInts
import rclpy
from rclpy.node import Node

class ServiceClient(Node):
    def __init__(self):
        super().__init__('service_client')
        self.client = self.create_client(AddTwoInts, 'add_two_ints')

    def send_request(self, a, b):
        while not self.client.wait_for_service(timeout_sec=1.0):
            self.get_logger().info('Service not available, waiting again...')
        
        request = AddTwoInts.Request()
        request.a = a
        request.b = b
        self.future = self.client.call_async(request)
        return self.future
```

## Working with Actions

### Creating an Action Server

```python
from rclpy.action import ActionServer
from example_interfaces.action import Fibonacci

class FibonacciActionServer(Node):
    def __init__(self):
        super().__init__('fibonacci_action_server')
        self._action_server = ActionServer(
            self,
            Fibonacci,
            'fibonacci',
            self.execute_callback)

    def execute_callback(self, goal_handle):
        self.get_logger().info('Executing goal...')
        
        feedback_msg = Fibonacci.Feedback()
        feedback_msg.sequence = [0, 1]
        
        for i in range(1, goal_handle.request.order):
            feedback_msg.sequence.append(
                feedback_msg.sequence[i] + feedback_msg.sequence[i-1])
            
            self.get_logger().info(f'Feedback: {feedback_msg.sequence}')
            goal_handle.publish_feedback(feedback_msg)
            
        goal_handle.succeed()
        result = Fibonacci.Result()
        result.sequence = feedback_msg.sequence
        return result
```

### Creating an Action Client

```python
from rclpy.action import ActionClient
from example_interfaces.action import Fibonacci

class FibonacciActionClient(Node):
    def __init__(self):
        super().__init__('fibonacci_action_client')
        self._action_client = ActionClient(
            self,
            Fibonacci,
            'fibonacci')

    def send_goal(self, order):
        goal_msg = Fibonacci.Goal()
        goal_msg.order = order

        self._action_client.wait_for_server()
        self._send_goal_future = self._action_client.send_goal_async(
            goal_msg,
            feedback_callback=self.feedback_callback)

        self._send_goal_future.add_done_callback(self.goal_response_callback)

    def feedback_callback(self, feedback_msg):
        self.get_logger().info(f'Received feedback: {feedback_msg.feedback.sequence}')
```

## Best Practices with rclpy

### Error Handling

Always include proper error handling in your nodes:

```python
def main(args=None):
    rclpy.init(args=args)
    node = MyRobotNode()
    
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        node.get_logger().info('Interrupted by user')
    except Exception as e:
        node.get_logger().error(f'Error in node: {e}')
    finally:
        node.destroy_node()
        rclpy.shutdown()
```

### Parameter Handling

Use ROS 2 parameters for configurable behavior:

```python
class ConfigurableNode(Node):
    def __init__(self):
        super().__init__('configurable_node')
        
        # Declare parameters with default values
        self.declare_parameter('frequency', 1.0)
        self.declare_parameter('robot_name', 'my_robot')
        
        # Access parameter values
        frequency = self.get_parameter('frequency').value
        robot_name = self.get_parameter('robot_name').value
```

### Logging

Use the built-in logger for debugging and monitoring:

```python
self.get_logger().debug('Debug message')
self.get_logger().info('Informational message')
self.get_logger().warn('Warning message')
self.get_logger().error('Error message')
self.get_logger().fatal('Fatal error message')
```

## Integration with AI/ML

Python's strength in AI/ML makes rclpy particularly valuable for integrating machine learning models with robotic systems:

```python
import tensorflow as tf
from sensor_msgs.msg import Image
from geometry_msgs.msg import Twist

class MLControlNode(Node):
    def __init__(self):
        super().__init__('ml_control_node')
        
        # Load pre-trained model
        self.model = tf.keras.models.load_model('/path/to/model')
        
        # Create subscriber for camera images
        self.image_sub = self.create_subscription(
            Image,
            '/camera/image_raw',
            self.image_callback,
            10)
        
        # Create publisher for velocity commands
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)
    
    def image_callback(self, msg):
        # Convert ROS image to format suitable for model
        processed_image = self.process_ros_image(msg)
        
        # Get prediction from model
        prediction = self.model.predict(processed_image)
        
        # Convert prediction to robot command
        cmd_vel = self.prediction_to_cmd_vel(prediction)
        
        # Publish command
        self.cmd_vel_pub.publish(cmd_vel)
```

## Conclusion

rclpy provides a powerful and flexible interface for developing ROS 2 applications in Python. Its integration with Python's rich ecosystem of scientific and machine learning libraries makes it an excellent choice for AI-powered robotic applications. Understanding how to create nodes, publishers, subscribers, services, and actions with rclpy is essential for building complex humanoid robotics systems.

## References

1. ROS 2 Documentation. (2023). *rclpy User Documentation*. Retrieved from https://docs.ros.org/en/rolling/p/rclpy/
2. ROS 2 Documentation. (2023). *Writing a Simple Publisher and Subscriber (Python)*. Retrieved from https://docs.ros.org/en/rolling/Tutorials/Writing-A-Simple-Py-Publisher-And-Subscriber.html