# Voice-to-Action Architecture (Whisper + ROS 2)

## Introduction

The integration of voice recognition with robotic systems represents a significant advancement in human-robot interaction. This section explores the architecture for connecting speech recognition systems like OpenAI's Whisper to ROS 2-based robotic platforms, enabling natural language commands to control humanoid robots. This voice-to-action pipeline demonstrates how AI systems can interpret human speech and translate it into robotic actions.

## Voice-to-Action Pipeline Overview

### System Components

The voice-to-action architecture consists of several key components:

1. **Audio Input**: Capturing speech from the environment
2. **Speech Recognition**: Converting audio to text
3. **Natural Language Processing**: Interpreting the meaning of the text
4. **Command Mapping**: Translating natural language to robot commands
5. **Action Execution**: Executing the commands on the robot
6. **Feedback System**: Providing confirmation to the user

### Architecture Flow

```
User Speech → Audio Capture → Speech Recognition → NLP → Command Mapping → ROS 2 Actions → Robot Execution
```

## Speech Recognition with Whisper

### Introduction to Whisper

OpenAI's Whisper is a state-of-the-art automatic speech recognition (ASR) system trained on a large dataset of diverse audio. It can recognize speech in multiple languages and handle various accents and background noises.

### Whisper Integration

```python
# Example of integrating Whisper for speech recognition
import whisper
import rospy
from std_msgs.msg import String
import pyaudio
import wave
import threading

class WhisperSpeechRecognizer:
    def __init__(self):
        # Load Whisper model
        self.model = whisper.load_model("base")  # or "small", "medium", "large"
        
        # Initialize audio recording
        self.audio_format = pyaudio.paInt16
        self.channels = 1
        self.rate = 44100
        self.chunk = 1024
        self.record_seconds = 5
        
        # ROS publisher for recognized text
        self.pub = rospy.Publisher('recognized_text', String, queue_size=10)
        
        # Start audio recording thread
        self.recording = False
        self.audio_thread = threading.Thread(target=self.record_audio_loop)
        self.audio_thread.daemon = True
        self.audio_thread.start()
    
    def record_audio_loop(self):
        while not rospy.is_shutdown():
            if self.should_record():
                self.record_and_recognize()
    
    def record_and_recognize(self):
        audio = pyaudio.PyAudio()
        
        # Open stream
        stream = audio.open(format=self.audio_format,
                           channels=self.channels,
                           rate=self.rate,
                           input=True,
                           frames_per_buffer=self.chunk)
        
        rospy.loginfo("Recording...")
        frames = []
        
        for i in range(0, int(self.rate / self.chunk * self.record_seconds)):
            data = stream.read(self.chunk)
            frames.append(data)
        
        rospy.loginfo("Finished recording")
        
        # Stop stream
        stream.stop_stream()
        stream.close()
        audio.terminate()
        
        # Save to WAV file temporarily
        filename = "temp_recording.wav"
        wf = wave.open(filename, 'wb')
        wf.setnchannels(self.channels)
        wf.setsampwidth(audio.get_sample_size(self.audio_format))
        wf.setframerate(self.rate)
        wf.writeframes(b''.join(frames))
        wf.close()
        
        # Recognize speech using Whisper
        result = self.model.transcribe(filename)
        recognized_text = result["text"]
        
        # Publish recognized text
        msg = String()
        msg.data = recognized_text
        self.pub.publish(msg)
        
        rospy.loginfo(f"Recognized: {recognized_text}")
```

## Natural Language Processing for Robot Commands

### Intent Recognition

Once speech is converted to text, the system must identify the user's intent:

```python
# Example of intent recognition
class IntentRecognizer:
    def __init__(self):
        # Define command patterns
        self.command_patterns = {
            'move_forward': ['move forward', 'go forward', 'walk forward', 'step forward'],
            'move_backward': ['move backward', 'go backward', 'walk backward', 'step backward'],
            'turn_left': ['turn left', 'rotate left', 'pivot left'],
            'turn_right': ['turn right', 'rotate right', 'pivot right'],
            'raise_arm': ['raise your arm', 'lift your arm', 'put your arm up'],
            'lower_arm': ['lower your arm', 'drop your arm', 'put your arm down'],
            'wave': ['wave', 'wave hello', 'say hello with your hand'],
            'dance': ['dance', 'do a dance', 'perform a dance'],
            'stop': ['stop', 'halt', 'freeze', 'pause']
        }
    
    def recognize_intent(self, text):
        text_lower = text.lower().strip()
        
        for intent, patterns in self.command_patterns.items():
            for pattern in patterns:
                if pattern in text_lower:
                    return intent
        
        # If no pattern matches, return None
        return None
```

### Entity Extraction

Beyond intent, the system may need to extract specific parameters:

```python
# Example of entity extraction
import re

class EntityExtractor:
    def __init__(self):
        self.distance_pattern = r'(\d+(?:\.\d+)?)\s*(m(?:eter)?s?|cm|mm|ft|feet)'
        self.angle_pattern = r'(\d+(?:\.\d+)?)\s*(degrees?|deg|°)'
        self.duration_pattern = r'(\d+(?:\.\d+)?)\s*(seconds?|secs?|minutes?|mins?)'
    
    def extract_entities(self, text):
        entities = {}
        
        # Extract distances
        distance_matches = re.findall(self.distance_pattern, text)
        if distance_matches:
            entities['distance'] = self.convert_to_meters(distance_matches[0])
        
        # Extract angles
        angle_matches = re.findall(self.angle_pattern, text)
        if angle_matches:
            entities['angle'] = float(angle_matches[0][0])
        
        # Extract durations
        duration_matches = re.findall(self.duration_pattern, text)
        if duration_matches:
            entities['duration'] = self.convert_to_seconds(duration_matches[0])
        
        return entities
    
    def convert_to_meters(self, match):
        value, unit = match
        value = float(value)
        
        if unit.startswith('cm'):
            return value / 100
        elif unit.startswith('mm'):
            return value / 1000
        elif unit.startswith('ft') or unit == 'feet':
            return value * 0.3048
        else:  # meters
            return value
    
    def convert_to_seconds(self, match):
        value, unit = match
        value = float(value)
        
        if unit.startswith('min'):
            return value * 60
        else:  # seconds
            return value
```

## Command Mapping to ROS 2 Actions

### ROS 2 Action Interface

ROS 2 actions are ideal for long-running robot commands:

```python
# Example of ROS 2 action for robot movement
import rclpy
from rclpy.action import ActionServer
from rclpy.node import Node
from geometry_msgs.msg import Twist
from std_msgs.msg import String

class VoiceCommandMapper(Node):
    def __init__(self):
        super().__init__('voice_command_mapper')
        
        # Subscribe to recognized text
        self.text_sub = self.create_subscription(
            String,
            'recognized_text',
            self.text_callback,
            10)
        
        # Publisher for robot commands
        self.cmd_vel_pub = self.create_publisher(Twist, '/cmd_vel', 10)
        
        # Intent recognizer
        self.intent_recognizer = IntentRecognizer()
        self.entity_extractor = EntityExtractor()
        
        self.get_logger().info('Voice Command Mapper initialized')
    
    def text_callback(self, msg):
        text = msg.data
        self.get_logger().info(f'Received text: {text}')
        
        # Recognize intent
        intent = self.intent_recognizer.recognize_intent(text)
        if intent is None:
            self.get_logger().warn(f'Unknown command: {text}')
            return
        
        # Extract entities
        entities = self.entity_extractor.extract_entities(text)
        
        # Execute command based on intent
        self.execute_command(intent, entities)
    
    def execute_command(self, intent, entities):
        cmd_vel = Twist()
        
        if intent == 'move_forward':
            cmd_vel.linear.x = 0.5  # m/s
            duration = entities.get('duration', 2.0)  # default 2 seconds
            self.execute_timed_command(cmd_vel, duration)
            
        elif intent == 'move_backward':
            cmd_vel.linear.x = -0.5  # m/s
            duration = entities.get('duration', 2.0)
            self.execute_timed_command(cmd_vel, duration)
            
        elif intent == 'turn_left':
            cmd_vel.angular.z = 0.5  # rad/s
            duration = entities.get('duration', 2.0)
            self.execute_timed_command(cmd_vel, duration)
            
        elif intent == 'turn_right':
            cmd_vel.angular.z = -0.5  # rad/s
            duration = entities.get('duration', 2.0)
            self.execute_timed_command(cmd_vel, duration)
            
        elif intent == 'stop':
            cmd_vel.linear.x = 0.0
            cmd_vel.angular.z = 0.0
            self.cmd_vel_pub.publish(cmd_vel)
            
        else:
            self.get_logger().info(f'Intent {intent} not yet implemented')
    
    def execute_timed_command(self, cmd_vel, duration):
        # Execute command for specified duration
        start_time = self.get_clock().now()
        end_time = start_time + rclpy.time.Duration(seconds=duration)
        
        while self.get_clock().now() < end_time:
            self.cmd_vel_pub.publish(cmd_vel)
            # Sleep briefly to allow other callbacks to run
            rclpy.spin_once(self, timeout_sec=0.1)
        
        # Stop the robot after the command
        stop_cmd = Twist()
        self.cmd_vel_pub.publish(stop_cmd)
```

## Advanced Voice Command Processing

### Context-Aware Commands

More sophisticated systems can maintain context:

```python
# Example of context-aware command processing
class ContextAwareProcessor:
    def __init__(self):
        self.context = {
            'last_location': None,
            'current_task': None,
            'robot_state': 'idle'
        }
        self.intent_recognizer = IntentRecognizer()
        self.entity_extractor = EntityExtractor()
    
    def process_command_with_context(self, text):
        # Recognize intent and entities
        intent = self.intent_recognizer.recognize_intent(text)
        entities = self.entity_extractor.extract_entities(text)
        
        # Augment with context
        augmented_command = {
            'intent': intent,
            'entities': entities,
            'context': self.context.copy()
        }
        
        # Process based on context
        if intent == 'go_back':
            if self.context['last_location']:
                augmented_command['target_location'] = self.context['last_location']
            else:
                raise ValueError("No previous location to return to")
        
        return augmented_command
```

### Multi-Step Commands

Systems can handle complex, multi-step commands:

```python
# Example of multi-step command processing
class MultiStepProcessor:
    def __init__(self):
        self.intent_recognizer = IntentRecognizer()
        self.entity_extractor = EntityExtractor()
    
    def parse_multi_step_command(self, text):
        # Split command into steps (simplified approach)
        # In practice, this would use more sophisticated NLP
        if 'then' in text.lower():
            steps = text.split('then')
        elif 'and then' in text.lower():
            steps = text.split('and then')
        else:
            # Single step command
            return [self.parse_single_command(text)]
        
        parsed_steps = []
        for step in steps:
            step = step.strip()
            if step:
                parsed_steps.append(self.parse_single_command(step))
        
        return parsed_steps
    
    def parse_single_command(self, text):
        intent = self.intent_recognizer.recognize_intent(text)
        entities = self.entity_extractor.extract_entities(text)
        
        return {
            'intent': intent,
            'entities': entities,
            'raw_text': text
        }
```

## Integration with Humanoid Robot Control

### Whole-Body Command Execution

For humanoid robots, commands may involve multiple subsystems:

```python
# Example of whole-body command execution
class HumanoidCommandExecutor(Node):
    def __init__(self):
        super().__init__('humanoid_command_executor')
        
        # Publishers for different robot parts
        self.base_cmd_pub = self.create_publisher(Twist, '/base/cmd_vel', 10)
        self.arm_cmd_pub = self.create_publisher(JointTrajectory, '/arm_controller/joint_trajectory', 10)
        self.head_cmd_pub = self.create_publisher(JointTrajectory, '/head_controller/joint_trajectory', 10)
        
        # Action clients for complex behaviors
        self.dance_client = ActionClient(self, DanceAction, '/dance_behavior')
        self.walk_client = ActionClient(self, WalkAction, '/walk_behavior')
    
    def execute_humanoid_command(self, command):
        intent = command['intent']
        
        if intent in ['move_forward', 'move_backward', 'turn_left', 'turn_right']:
            self.execute_base_movement(command)
        elif intent in ['raise_arm', 'lower_arm', 'wave']:
            self.execute_arm_movement(command)
        elif intent == 'dance':
            self.execute_dance_behavior(command)
        else:
            self.get_logger().warn(f'Command {intent} not implemented for humanoid')
    
    def execute_base_movement(self, command):
        # Execute movement with base of the robot
        twist = Twist()
        # ... populate twist message based on command
        self.base_cmd_pub.publish(twist)
    
    def execute_arm_movement(self, command):
        # Execute arm movement
        trajectory = JointTrajectory()
        # ... populate trajectory based on command
        self.arm_cmd_pub.publish(trajectory)
    
    def execute_dance_behavior(self, command):
        # Execute complex dance behavior via action
        goal = DanceAction.Goal()
        # ... populate goal based on command
        self.dance_client.send_goal(goal)
```

## Error Handling and Feedback

### Confidence Thresholds

Implement confidence-based filtering:

```python
# Example of confidence-based processing
class ConfidentProcessor:
    def __init__(self, whisper_model):
        self.model = whisper_model
        self.confidence_threshold = 0.7  # Minimum confidence to accept transcription
    
    def process_with_confidence(self, audio_file):
        result = self.model.transcribe(audio_file, return_segments=True)
        
        # Calculate confidence (simplified approach)
        avg_logprob = result.get("avg_logprob", -1.0)
        confidence = self.logprob_to_confidence(avg_logprob)
        
        if confidence >= self.confidence_threshold:
            return result["text"], confidence
        else:
            return None, confidence
    
    def logprob_to_confidence(self, logprob):
        # Convert log probability to confidence score (0-1)
        # This is a simplified conversion - actual implementation may vary
        return max(0.0, min(1.0, (-logprob + 2.0) / 4.0))
```

### User Feedback

Provide feedback to the user:

```python
# Example of user feedback system
class FeedbackSystem:
    def __init__(self, node):
        self.node = node
        self.tts_publisher = node.create_publisher(String, '/tts_commands', 10)
        self.animation_publisher = node.create_publisher(String, '/animations', 10)
    
    def provide_feedback(self, command, success, message=""):
        if success:
            feedback_text = f"I understood your command '{command}' and executed it successfully."
        else:
            feedback_text = f"I didn't understand or couldn't execute '{command}'. {message}"
        
        # Publish to text-to-speech system
        tts_msg = String()
        tts_msg.data = feedback_text
        self.tts_publisher.publish(tts_msg)
        
        # Trigger acknowledgment animation
        anim_msg = String()
        anim_msg.data = "acknowledge" if success else "confused"
        self.animation_publisher.publish(anim_msg)
```

## Conclusion

The voice-to-action architecture represents a sophisticated integration of AI technologies with robotic systems. By connecting speech recognition systems like Whisper to ROS 2-based robots, we enable natural human-robot interaction that can significantly enhance the usability and accessibility of robotic systems. The architecture involves multiple components working together: speech recognition, natural language processing, command mapping, and action execution. Each component must be carefully designed and integrated to create a robust and responsive voice-controlled robotic system.

## References

1. Radford, A., Kim, J. W., Xu, T., Khlae, G., McLeavey, C., & Sutskever, I. (2022). *Robust speech recognition via large-scale weak supervision*. arXiv preprint arXiv:2212.04356.
2. ROS 2 Documentation. (2023). *Actions*. Retrieved from https://docs.ros.org/en/rolling/Concepts/About-Actions.html