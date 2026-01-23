# Capstone Demo Architecture

## Introduction

The capstone demonstration brings together all the concepts explored throughout this textbook: Physical AI, ROS 2 as the robotic nervous system, simulation environments, AI perception, and voice-to-action capabilities. This chapter presents a comprehensive architecture for a humanoid robot that receives voice commands and executes corresponding movements, demonstrating the integration of all the technologies discussed.

## System Overview

### Architecture Components

The complete system consists of interconnected components:

1. **Voice Input System**: Captures and processes spoken commands
2. **Natural Language Processor**: Interprets commands and extracts intent
3. **ROS 2 Command Router**: Routes commands to appropriate robot subsystems
4. **Simulation Environment**: Provides physics-based simulation of the humanoid
5. **Robot Control System**: Executes movements and actions
6. **Feedback System**: Provides confirmation and status updates

### Integration Architecture

```
User Voice Command → Audio Capture → Speech Recognition → NLP → Command Mapping → ROS 2 → Robot Control → Physical/Visual Response
```

## Voice Command Processing Pipeline

### Audio Capture and Preprocessing

The system begins with capturing audio from the environment:

```python
# Audio capture module
import pyaudio
import numpy as np
import threading
import queue

class AudioCapture:
    def __init__(self, sample_rate=16000, chunk_size=1024):
        self.sample_rate = sample_rate
        self.chunk_size = chunk_size
        self.audio_queue = queue.Queue()
        self.is_recording = False
        
        # Initialize PyAudio
        self.audio = pyaudio.PyAudio()
        
        # Setup audio stream
        self.stream = self.audio.open(
            format=pyaudio.paInt16,
            channels=1,
            rate=self.sample_rate,
            input=True,
            frames_per_buffer=self.chunk_size
        )
    
    def start_capture(self):
        self.is_recording = True
        self.capture_thread = threading.Thread(target=self._capture_loop)
        self.capture_thread.start()
    
    def _capture_loop(self):
        while self.is_recording:
            data = self.stream.read(self.chunk_size)
            audio_chunk = np.frombuffer(data, dtype=np.int16).astype(np.float32) / 32768.0
            self.audio_queue.put(audio_chunk)
    
    def stop_capture(self):
        self.is_recording = False
        self.capture_thread.join()
        self.stream.stop_stream()
        self.stream.close()
        self.audio.terminate()
```

### Speech Recognition with Whisper

Processing the captured audio using Whisper:

```python
# Whisper-based speech recognition
import whisper
import tempfile
import os
import numpy as np
from scipy.io import wavfile

class WhisperRecognizer:
    def __init__(self, model_size="base"):
        self.model = whisper.load_model(model_size)
        self.sample_rate = 16000
    
    def recognize_speech(self, audio_data):
        # Create temporary file for Whisper
        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as temp_file:
            # Write audio data to temporary file
            wavfile.write(temp_file.name, self.sample_rate, 
                         (audio_data * 32767).astype(np.int16))
            
            # Transcribe using Whisper
            result = self.model.transcribe(temp_file.name)
            
            # Clean up temporary file
            os.unlink(temp_file.name)
            
            return result["text"].strip()
```

## Natural Language Processing Module

### Intent Classification

Classifying the recognized text into actionable intents:

```python
# Intent classification module
import re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
import pickle

class IntentClassifier:
    def __init__(self):
        # Define possible intents and example phrases
        self.intents = {
            'move_forward': [
                'move forward', 'go forward', 'walk forward', 'step forward',
                'move ahead', 'go straight', 'walk straight'
            ],
            'move_backward': [
                'move backward', 'go backward', 'walk backward', 'step backward',
                'move back', 'go back', 'walk back'
            ],
            'turn_left': [
                'turn left', 'rotate left', 'pivot left', 'turn to the left'
            ],
            'turn_right': [
                'turn right', 'rotate right', 'pivot right', 'turn to the right'
            ],
            'raise_arm': [
                'raise your arm', 'lift your arm', 'put your arm up',
                'raise left arm', 'raise right arm'
            ],
            'lower_arm': [
                'lower your arm', 'drop your arm', 'put your arm down',
                'lower left arm', 'lower right arm'
            ],
            'wave': [
                'wave', 'wave hello', 'say hello with your hand',
                'waggle your hand', 'move your hand'
            ],
            'dance': [
                'dance', 'do a dance', 'perform a dance', 'move to music'
            ],
            'stop': [
                'stop', 'halt', 'freeze', 'pause', 'cease movement'
            ]
        }
        
        # Prepare training data
        texts = []
        labels = []
        for intent, examples in self.intents.items():
            for example in examples:
                texts.append(example)
                labels.append(intent)
        
        # Vectorize the text data
        self.vectorizer = TfidfVectorizer(ngram_range=(1, 2))
        X = self.vectorizer.fit_transform(texts)
        
        # Train classifier
        self.classifier = MultinomialNB()
        self.classifier.fit(X, labels)
    
    def classify_intent(self, text):
        # Vectorize input text
        X = self.vectorizer.transform([text])
        
        # Predict intent
        predicted_intent = self.classifier.predict(X)[0]
        confidence = max(self.classifier.predict_proba(X)[0])
        
        return predicted_intent, confidence
```

### Entity Extraction

Extracting specific parameters from commands:

```python
# Entity extraction module
import re

class EntityExtractor:
    def __init__(self):
        # Define patterns for extracting numerical values
        self.distance_pattern = r'(\d+(?:\.\d+)?)\s*(m(?:eter)?s?|cm|mm|ft|feet)'
        self.angle_pattern = r'(\d+(?:\.\d+)?)\s*(degrees?|deg|°)'
        self.duration_pattern = r'(\d+(?:\.\d+)?)\s*(seconds?|secs?|minutes?|mins?)'
        self.speed_pattern = r'(\d+(?:\.\d+)?)\s*(m/s|cm/s|mph|km/h)'
    
    def extract_entities(self, text):
        entities = {}
        
        # Extract distances
        distance_match = re.search(self.distance_pattern, text)
        if distance_match:
            value, unit = distance_match.groups()
            entities['distance'] = self._convert_distance(float(value), unit)
        
        # Extract angles
        angle_match = re.search(self.angle_pattern, text)
        if angle_match:
            value, unit = angle_match.groups()
            entities['angle'] = float(value)
        
        # Extract durations
        duration_match = re.search(self.duration_pattern, text)
        if duration_match:
            value, unit = duration_match.groups()
            entities['duration'] = self._convert_duration(float(value), unit)
        
        # Extract speeds
        speed_match = re.search(self.speed_pattern, text)
        if speed_match:
            value, unit = speed_match.groups()
            entities['speed'] = self._convert_speed(float(value), unit)
        
        return entities
    
    def _convert_distance(self, value, unit):
        if unit.startswith('cm'):
            return value / 100
        elif unit.startswith('mm'):
            return value / 1000
        elif unit.startswith('ft') or unit == 'feet':
            return value * 0.3048
        else:  # meters
            return value
    
    def _convert_duration(self, value, unit):
        if unit.startswith('min'):
            return value * 60
        else:  # seconds
            return value
    
    def _convert_speed(self, value, unit):
        if unit == 'cm/s':
            return value / 100
        elif unit == 'mph':
            return value * 0.44704  # miles per hour to m/s
        elif unit == 'km/h':
            return value / 3.6  # km/h to m/s
        else:  # m/s
            return value
```

## ROS 2 Command Routing System

### Main Command Router Node

The central node that processes commands and routes them to appropriate subsystems:

```python
# Main command router node
import rclpy
from rclpy.node import Node
from std_msgs.msg import String, Bool
from geometry_msgs.msg import Twist
from trajectory_msgs.msg import JointTrajectory, JointTrajectoryPoint
from builtin_interfaces.msg import Duration
import threading
import queue

class CommandRouter(Node):
    def __init__(self):
        super().__init__('command_router')
        
        # Publishers for different robot subsystems
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)
        self.arm_traj_pub = self.create_publisher(JointTrajectory, '/arm_controller/joint_trajectory', 10)
        self.head_traj_pub = self.create_publisher(JointTrajectory, '/head_controller/joint_trajectory', 10)
        self.feedback_pub = self.create_publisher(String, '/system_feedback', 10)
        
        # Subscriber for recognized commands
        self.command_sub = self.create_subscription(
            String,
            '/processed_commands',
            self.command_callback,
            10)
        
        # Initialize NLP components
        self.intent_classifier = IntentClassifier()
        self.entity_extractor = EntityExtractor()
        
        # Command queue for processing
        self.command_queue = queue.Queue()
        self.command_thread = threading.Thread(target=self.process_commands)
        self.command_thread.daemon = True
        self.command_thread.start()
        
        self.get_logger().info('Command Router initialized')
    
    def command_callback(self, msg):
        # Add received command to processing queue
        self.command_queue.put(msg.data)
    
    def process_commands(self):
        while rclpy.ok():
            try:
                # Get command from queue (with timeout)
                command_text = self.command_queue.get(timeout=1.0)
                
                # Classify intent
                intent, confidence = self.intent_classifier.classify_intent(command_text)
                
                # Extract entities
                entities = self.entity_extractor.extract_entities(command_text)
                
                # Execute command if confidence is sufficient
                if confidence > 0.7:  # Confidence threshold
                    self.execute_command(intent, entities, command_text)
                else:
                    self.get_logger().warn(f'Low confidence ({confidence:.2f}) for command: {command_text}')
                    self.publish_feedback(f"I didn't understand that command clearly: {command_text}")
                
                self.command_queue.task_done()
            except queue.Empty:
                continue  # Timeout occurred, continue loop
            except Exception as e:
                self.get_logger().error(f'Error processing command: {e}')
    
    def execute_command(self, intent, entities, original_command):
        self.get_logger().info(f'Executing command: {intent} with entities: {entities}')
        
        if intent == 'move_forward':
            self.move_forward(entities)
        elif intent == 'move_backward':
            self.move_backward(entities)
        elif intent == 'turn_left':
            self.turn_left(entities)
        elif intent == 'turn_right':
            self.turn_right(entities)
        elif intent == 'raise_arm':
            self.raise_arm(entities)
        elif intent == 'lower_arm':
            self.lower_arm(entities)
        elif intent == 'wave':
            self.wave(entities)
        elif intent == 'dance':
            self.dance(entities)
        elif intent == 'stop':
            self.stop_movement()
        else:
            self.get_logger().warn(f'Unknown intent: {intent}')
            self.publish_feedback(f"I don't know how to '{original_command}'")
    
    def move_forward(self, entities):
        twist = Twist()
        distance = entities.get('distance', 1.0)  # Default 1 meter
        speed = entities.get('speed', 0.5)  # Default 0.5 m/s
        
        twist.linear.x = speed
        
        # Calculate time to travel the distance
        duration = distance / speed
        self.execute_timed_command(twist, duration)
        
        self.publish_feedback(f"Moving forward {distance} meters")
    
    def move_backward(self, entities):
        twist = Twist()
        distance = entities.get('distance', 1.0)  # Default 1 meter
        speed = entities.get('speed', 0.5)  # Default 0.5 m/s
        
        twist.linear.x = -speed  # Negative for backward
        
        # Calculate time to travel the distance
        duration = distance / speed
        self.execute_timed_command(twist, duration)
        
        self.publish_feedback(f"Moving backward {distance} meters")
    
    def turn_left(self, entities):
        twist = Twist()
        angle = entities.get('angle', 90.0)  # Default 90 degrees
        angular_speed = entities.get('speed', 0.5)  # Default 0.5 rad/s
        
        twist.angular.z = angular_speed
        
        # Calculate time to turn the angle
        duration = angle * (3.14159 / 180.0) / angular_speed  # Convert degrees to radians
        self.execute_timed_command(twist, duration)
        
        self.publish_feedback(f"Turning left {angle} degrees")
    
    def turn_right(self, entities):
        twist = Twist()
        angle = entities.get('angle', 90.0)  # Default 90 degrees
        angular_speed = entities.get('speed', 0.5)  # Default 0.5 rad/s
        
        twist.angular.z = -angular_speed  # Negative for right turn
        
        # Calculate time to turn the angle
        duration = angle * (3.14159 / 180.0) / angular_speed  # Convert degrees to radians
        self.execute_timed_command(twist, duration)
        
        self.publish_feedback(f"Turning right {angle} degrees")
    
    def execute_timed_command(self, twist_cmd, duration):
        start_time = self.get_clock().now()
        end_time = start_time + rclpy.time.Duration(seconds=duration)
        
        while self.get_clock().now() < end_time:
            self.cmd_vel_pub.publish(twist_cmd)
            # Brief sleep to allow other callbacks to run
            rclpy.spin_once(self, timeout_sec=0.01)
        
        # Stop movement after duration
        stop_cmd = Twist()
        self.cmd_vel_pub.publish(stop_cmd)
    
    def stop_movement(self):
        stop_cmd = Twist()
        self.cmd_vel_pub.publish(stop_cmd)
        self.publish_feedback("Stopping movement")
    
    def publish_feedback(self, message):
        feedback_msg = String()
        feedback_msg.data = message
        self.feedback_pub.publish(feedback_msg)
```

## Simulation Integration

### Gazebo/Humanoid Robot Interface

Connecting the command system to the simulated humanoid:

```python
# Simulation interface for humanoid robot
import rclpy
from rclpy.node import Node
from sensor_msgs.msg import JointState
from control_msgs.msg import JointTrajectoryControllerState
from std_msgs.msg import String
import math

class SimulationInterface(Node):
    def __init__(self):
        super().__init__('simulation_interface')
        
        # Subscriber for system feedback
        self.feedback_sub = self.create_subscription(
            String,
            '/system_feedback',
            self.feedback_callback,
            10)
        
        # Publishers for joint control
        self.joint_cmd_pub = self.create_publisher(JointTrajectory, '/joint_trajectory_controller/joint_trajectory', 10)
        
        # Subscriber for joint states
        self.joint_state_sub = self.create_subscription(
            JointState,
            '/joint_states',
            self.joint_state_callback,
            10)
        
        # Store current joint states
        self.current_joints = {}
        
        self.get_logger().info('Simulation Interface initialized')
    
    def feedback_callback(self, msg):
        self.get_logger().info(f'System feedback: {msg.data}')
        # Could trigger animations or visual feedback in simulation
    
    def joint_state_callback(self, msg):
        # Update current joint positions
        for name, position in zip(msg.name, msg.position):
            self.current_joints[name] = position
    
    def execute_arm_movement(self, side, target_angle):
        # Create joint trajectory for arm movement
        traj = JointTrajectory()
        traj.joint_names = [f'{side}_shoulder_pitch', f'{side}_shoulder_roll', 
                           f'{side}_elbow_yaw', f'{side}_elbow_pitch']
        
        point = JointTrajectoryPoint()
        point.positions = [target_angle, 0.0, 0.0, 0.0]  # Simplified for example
        point.time_from_start.sec = 1
        point.time_from_start.nanosec = 0
        
        traj.points.append(point)
        self.joint_cmd_pub.publish(traj)
    
    def wave(self):
        # Execute waving motion
        self.get_logger().info('Executing waving motion')
        
        # Wave left arm up and down
        for i in range(5):
            self.execute_arm_movement('left', math.pi/2)  # Raise arm
            self.get_clock().sleep_for(rclpy.time.Duration(seconds=0.5))
            self.execute_arm_movement('left', 0.0)  # Lower arm
            self.get_clock().sleep_for(rclpy.time.Duration(seconds=0.5))
```

## Launch File for Complete System

### Bringing It All Together

A launch file to start all components:

```python
# launch/voice_controlled_humanoid.launch.py
from launch import LaunchDescription
from launch_ros.actions import Node
from launch.actions import DeclareLaunchArgument
from launch.substitutions import LaunchConfiguration

def generate_launch_description():
    # Declare launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='false')
    
    ld = LaunchDescription([
        # Declare launch argument
        DeclareLaunchArgument(
            'use_sim_time',
            default_value='false',
            description='Use simulation (Gazebo) clock if true'),
        
        # Audio capture node
        Node(
            package='voice_control_pkg',
            executable='audio_capture',
            name='audio_capture',
            parameters=[{'use_sim_time': use_sim_time}],
            output='screen'),
        
        # Speech recognition node
        Node(
            package='voice_control_pkg',
            executable='whisper_recognizer',
            name='whisper_recognizer',
            parameters=[{'use_sim_time': use_sim_time}],
            output='screen'),
        
        # Natural language processor
        Node(
            package='voice_control_pkg',
            executable='nlp_processor',
            name='nlp_processor',
            parameters=[{'use_sim_time': use_sim_time}],
            output='screen'),
        
        # Command router
        Node(
            package='voice_control_pkg',
            executable='command_router',
            name='command_router',
            parameters=[{'use_sim_time': use_sim_time}],
            output='screen'),
        
        # Simulation interface
        Node(
            package='voice_control_pkg',
            executable='simulation_interface',
            name='simulation_interface',
            parameters=[{'use_sim_time': use_sim_time}],
            output='screen'),
        
        # Robot state publisher (for visualization)
        Node(
            package='robot_state_publisher',
            executable='robot_state_publisher',
            name='robot_state_publisher',
            parameters=[{'use_sim_time': use_sim_time}],
            output='screen'),
    ])
    
    return ld
```

## System Validation and Testing

### Testing Scenarios

The system should be validated with various scenarios:

1. **Basic Commands**: Test simple movement commands
2. **Complex Commands**: Test commands with parameters (distances, angles)
3. **Error Handling**: Test with unclear or unrecognized commands
4. **Concurrent Operations**: Test multiple commands in sequence
5. **Simulation Integration**: Validate behavior in simulated environment

### Performance Metrics

Key metrics for evaluation:

- **Recognition Accuracy**: Percentage of correctly recognized commands
- **Response Time**: Time from command to robot action
- **Execution Accuracy**: How well the robot performs the requested action
- **Robustness**: Performance under various acoustic conditions

## Conclusion

This capstone demonstration architecture showcases the integration of all the concepts covered in this textbook. It demonstrates how Physical AI principles, ROS 2 communication patterns, simulation environments, and AI perception systems can work together to create a sophisticated voice-controlled humanoid robot. The architecture is modular and extensible, allowing for additional capabilities to be added as needed.

The system represents a complete pipeline from voice input to physical action, incorporating state-of-the-art technologies like Whisper for speech recognition and ROS 2 for robot communication. This serves as a foundation for developing more complex humanoid robot applications that can interact naturally with humans through voice commands.

## References

1. ROS 2 Documentation. (2023). *ROS 2 Launch System*. Retrieved from https://docs.ros.org/en/rolling/Tutorials/Launch-Files.html
2. OpenAI. (2022). *Whisper: Robust Speech Recognition via Large-Scale Weak Supervision*. OpenAI blog.