# Nodes, Topics, and Services

## Understanding the Communication Framework

ROS 2's communication system is built around three primary patterns: nodes, topics, and services. These elements form the foundation of how different components of a robotic system communicate and coordinate with each other.

## Nodes: The Fundamental Units

### What is a Node?

A node is an executable process that interacts with the ROS 2 ecosystem. Nodes are the basic building blocks of a ROS 2 application, each typically responsible for a specific task or function. For example, one node might handle camera input, another might process sensor data, and a third might control the robot's movement.

### Node Characteristics

- **Modularity**: Each node performs a specific function, promoting modularity and separation of concerns
- **Independence**: Nodes can be started, stopped, and restarted independently
- **Language Agnostic**: Nodes can be written in different programming languages (C++, Python, etc.)
- **Distributed**: Nodes can run on different machines within the same ROS 2 network

### Creating Nodes

Nodes are instantiated from classes that inherit from the `rclpy.Node` class in Python or `rclcpp::Node` in C++. Each node must have a unique name within the ROS 2 domain to prevent conflicts.

## Topics: Publish-Subscribe Communication

### The Publish-Subscribe Pattern

Topics implement a publish-subscribe communication pattern, which is asynchronous and allows for one-to-many communication. Publishers send messages to a topic, and subscribers receive messages from that topic. This decouples publishers from subscribers, meaning they don't need to know about each other's existence.

### Key Features of Topics

- **Decoupling**: Publishers and subscribers don't need to know about each other
- **Scalability**: Multiple subscribers can listen to the same topic
- **Asynchronous**: Publishers and subscribers don't need to run simultaneously
- **Typed messages**: All messages on a topic must conform to a specific message type

### Message Types

ROS 2 comes with many standard message types (e.g., sensor_msgs, geometry_msgs, nav_msgs), but users can also define custom message types. Messages are defined in `.msg` files and compiled into language-specific code.

### Quality of Service (QoS)

QoS settings allow fine-tuning of topic behavior:
- **Reliability**: Reliable (messages guaranteed to arrive) or best-effort (messages may be dropped)
- **Durability**: Volatile (only new messages) or transient-local (includes historical messages)
- **History**: Keep-all or keep-last N messages
- **Depth**: Size of the message queue

## Services: Request-Response Communication

### The Request-Response Pattern

Services implement a request-response communication pattern, which is synchronous and creates a direct connection between a client and a server. When a client sends a request to a service, it waits for a response before continuing execution.

### Key Features of Services

- **Synchronous**: Clients block until they receive a response
- **Direct connection**: Creates a temporary connection between client and server
- **Request-Response**: Each request expects exactly one response
- **Typed interfaces**: Both request and response types are predefined

### Service Types

Like messages, services have predefined interfaces defined in `.srv` files. These files contain both the request and response message definitions.

## Practical Example: Node Communication

Let's consider a humanoid robot with the following nodes:

1. **Sensor Node**: Publishes joint positions to `/joint_states` topic
2. **Controller Node**: Subscribes to `/joint_states` and publishes desired movements to `/motion_commands` topic
3. **Motor Node**: Subscribes to `/motion_commands` and controls the physical motors
4. **Calibration Service**: Provides a `/calibrate_robot` service that clients can call to calibrate all joints

In this example:
- The sensor node continuously publishes joint state information
- The controller node processes this information and sends motion commands
- The motor node executes these commands
- When calibration is needed, any node can call the calibration service

## Quality of Service in Practice

Different types of data require different QoS settings:

- **Sensor data** (e.g., camera feeds): Often uses best-effort reliability and small history depth since older frames become irrelevant
- **Control commands**: Typically uses reliable delivery to ensure commands reach their destination
- **Configuration data**: Often uses transient-local durability so new subscribers receive the latest configuration immediately

## Best Practices

1. **Topic Naming**: Use descriptive, hierarchical names (e.g., `/arm/joint_states` rather than `/joints`)
2. **Message Design**: Keep messages focused and efficient
3. **Node Responsibilities**: Each node should have a single, well-defined responsibility
4. **Error Handling**: Implement proper error handling for communication failures
5. **Resource Management**: Clean up publishers, subscribers, and services when no longer needed

## Conclusion

Understanding nodes, topics, and services is crucial for developing effective robotic systems with ROS 2. These communication patterns provide the flexibility and modularity needed for complex humanoid robotics applications. The publish-subscribe model is ideal for continuous data streams like sensor readings, while services are perfect for discrete operations like calibration or configuration changes.

## References

1. ROS 2 Documentation. (2023). *Nodes and Topics*. Retrieved from https://docs.ros.org/en/rolling/Concepts/About-Topics.html
2. ROS 2 Documentation. (2023). *Services*. Retrieved from https://docs.ros.org/en/rolling/Concepts/About-Services.html