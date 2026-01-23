# URDF for Humanoid Robots

## Introduction to URDF

URDF (Unified Robot Description Format) is an XML-based format used to describe robot models in ROS. It defines the physical and visual properties of a robot, including its links, joints, inertial properties, visual meshes, and collision geometries. For humanoid robots, URDF is essential for defining the complex kinematic structure that enables realistic simulation and control.

## URDF Structure

### Basic Elements

A URDF file consists of several key elements:

- **Links**: Represent rigid bodies of the robot (e.g., torso, arms, legs, head)
- **Joints**: Define how links connect and move relative to each other
- **Materials**: Define visual appearance properties
- **Transmissions**: Define how actuators connect to joints (for control)

### Links

Links represent the rigid bodies of a robot. Each link can have:
- Visual properties (shape, color, mesh)
- Collision properties (collision geometry)
- Inertial properties (mass, center of mass, inertia tensor)

```xml
<link name="base_link">
  <visual>
    <geometry>
      <cylinder radius="0.2" length="0.6"/>
    </geometry>
    <material name="blue">
      <color rgba="0 0 0.8 1"/>
    </material>
  </visual>
  <collision>
    <geometry>
      <cylinder radius="0.2" length="0.6"/>
    </geometry>
  </collision>
  <inertial>
    <mass value="10"/>
    <inertia ixx="1.0" ixy="0.0" ixz="0.0" iyy="1.0" iyz="0.0" izz="1.0"/>
  </inertial>
</link>
```

### Joints

Joints define the connection between links and specify how they can move relative to each other. Common joint types include:

- **Revolute**: Rotational joint with limits
- **Continuous**: Rotational joint without limits
- **Prismatic**: Linear sliding joint with limits
- **Fixed**: No movement between links
- **Floating**: 6DOF movement (rarely used)
- **Planar**: Movement in a plane

```xml
<joint name="base_to_upper_leg" type="revolute">
  <parent link="base_link"/>
  <child link="upper_leg"/>
  <origin xyz="0 0 -0.3" rpy="0 0 0"/>
  <axis xyz="0 1 0"/>
  <limit lower="-1.57" upper="1.57" effort="100" velocity="1"/>
</joint>
```

## Humanoid Robot Structure

### Typical Humanoid Configuration

A humanoid robot typically consists of:
- Torso/base
- Head
- Two arms (each with shoulder, elbow, wrist joints)
- Two legs (each with hip, knee, ankle joints)

### Example: Simplified Humanoid URDF

```xml
<?xml version="1.0"?>
<robot name="simple_humanoid">
  <!-- Base/Torso -->
  <link name="torso">
    <visual>
      <geometry>
        <box size="0.3 0.2 0.5"/>
      </geometry>
      <material name="grey">
        <color rgba="0.5 0.5 0.5 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <box size="0.3 0.2 0.5"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="5"/>
      <inertia ixx="0.1" ixy="0.0" ixz="0.0" iyy="0.1" iyz="0.0" izz="0.1"/>
    </inertial>
  </link>

  <!-- Head -->
  <link name="head">
    <visual>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
      <material name="skin">
        <color rgba="0.8 0.6 0.4 1"/>
      </material>
    </visual>
    <collision>
      <geometry>
        <sphere radius="0.1"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="1"/>
      <inertia ixx="0.01" ixy="0.0" ixz="0.0" iyy="0.01" iyz="0.0" izz="0.01"/>
    </inertial>
  </link>

  <!-- Neck Joint -->
  <joint name="neck_joint" type="revolute">
    <parent link="torso"/>
    <child link="head"/>
    <origin xyz="0 0 0.3" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-0.78" upper="0.78" effort="10" velocity="1"/>
  </joint>

  <!-- Left Arm -->
  <link name="left_shoulder">
    <visual>
      <geometry>
        <box size="0.1 0.1 0.2"/>
      </geometry>
      <material name="blue"/>
    </visual>
    <collision>
      <geometry>
        <box size="0.1 0.1 0.2"/>
      </geometry>
    </collision>
    <inertial>
      <mass value="0.5"/>
      <inertia ixx="0.001" ixy="0.0" ixz="0.0" iyy="0.001" iyz="0.0" izz="0.001"/>
    </inertial>
  </link>

  <joint name="left_shoulder_joint" type="revolute">
    <parent link="torso"/>
    <child link="left_shoulder"/>
    <origin xyz="0.15 0 0.1" rpy="0 0 0"/>
    <axis xyz="0 1 0"/>
    <limit lower="-1.57" upper="1.57" effort="10" velocity="1"/>
  </joint>

  <!-- Additional links and joints would continue similarly -->
</robot>
```

## URDF for Simulation

### Visual and Collision Properties

For simulation, URDF must define both visual and collision properties:

- **Visual**: Defines how the robot appears in visualization tools
- **Collision**: Defines the geometry used for physics simulation and collision detection

Often, collision geometry is simplified compared to visual geometry to improve simulation performance.

### Inertial Properties

Accurate inertial properties are crucial for realistic physics simulation:
- Mass: Total mass of the link
- Center of mass: Location of the center of mass relative to the link frame
- Inertia tensor: How mass is distributed around the center of mass

## URDF Best Practices

### Naming Conventions

- Use descriptive names that clearly indicate the purpose of each link and joint
- Follow a consistent naming scheme (e.g., `left_arm_shoulder`, `right_leg_knee`)
- Use underscores to separate components in names

### Organization

- Group related components in the file for easier maintenance
- Use comments to explain complex sections
- Consider using xacro (XML macros) to reduce repetition in complex robots

### Validation

- Use tools like `check_urdf` to validate URDF syntax
- Test the URDF in RViz to ensure it displays correctly
- Verify kinematic chains are properly connected

## Advanced URDF Concepts

### Gazebo-Specific Extensions

URDF can include Gazebo-specific elements for enhanced simulation:

```xml
<gazebo reference="left_wheel">
  <mu1>0.2</mu1>
  <mu2>0.2</mu2>
  <kp>1000000.0</kp>
  <kd>100.0</kd>
  <material>Gazebo/Blue</material>
</gazebo>
```

### Transmission Elements

For controlling joints, transmission elements define how actuators connect to joints:

```xml
<transmission name="left_shoulder_trans">
  <type>transmission_interface/SimpleTransmission</type>
  <joint name="left_shoulder_joint">
    <hardwareInterface>PositionJointInterface</hardwareInterface>
  </joint>
  <actuator name="left_shoulder_motor">
    <hardwareInterface>PositionJointInterface</hardwareInterface>
    <mechanicalReduction>1</mechanicalReduction>
  </actuator>
</transmission>
```

## Tools for Working with URDF

### Visualization

- **RViz**: ROS visualization tool that can display robot models
- **Gazebo**: Physics simulator that uses URDF for robot models
- **Blender**: Can import/export URDF files for detailed modeling

### Validation

- **check_urdf**: Command-line tool to validate URDF syntax
- **urdf_tutorial**: ROS package with examples and utilities

## Conclusion

URDF is fundamental to representing humanoid robots in ROS and simulation environments. Understanding how to properly define links, joints, and their properties is essential for creating realistic and functional robot models. Well-constructed URDF files enable accurate simulation, visualization, and control of complex humanoid robots.

## References

1. ROS Documentation. (2023). *URDF Overview*. Retrieved from http://wiki.ros.org/urdf
2. ROS Documentation. (2023). *URDF/XML Robot*. Retrieved from http://wiki.ros.org/urdf/XML