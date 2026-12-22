## Classes and the four pillars
A **class** is a blueprint that defines the data (fields) and behaviour (methods) of objects. An **object** is a runtime instance of a class. For example, a `Car` class may define fields such as colour and speed and methods such as `start()` and `brake()`. Individual car objects have their own state while sharing the class's behaviour.

Object-oriented programming organizes software around objects and their interactions. Its four commonly discussed pillars are:

|Pillar|Meaning|Example|
|-|-|-|
|Encapsulation|Guard state behind methods|`account.deposit()`|
|Abstraction|Expose what, hide how|`car.start()`|
|Inheritance|Reuse via *is-a*|`Dog extends Animal`|
|Polymorphism|One interface, many behaviours|`shape.area()`|

- **Encapsulation** bundles data and methods and controls access to internal state. A class can make fields private and provide validated methods to update them. This prevents callers from putting an object into an invalid state.
- **Abstraction** exposes essential operations while hiding implementation details. A user can call `car.start()` without knowing how the engine, sensors or electrical system work.
- **Inheritance** lets a subclass reuse and specialize a parent class. It models an *is-a* relationship, such as Dog being an Animal. Inheritance should be used only when the subtype can correctly behave as the parent type.
- **Polymorphism** allows code to work with a common interface while different object types provide their own behaviour. It reduces tight coupling and makes programs easier to extend.

## Polymorphism
**Polymorphism** means one interface can represent objects with different implementations. In object-oriented languages, it is commonly achieved through method overloading, method overriding and interface-based programming.

**Overloading** is resolved at compile time (different parameters). It occurs when methods have the same name but different parameter lists, such as a method that accepts an integer and another that accepts two integers. Changing only the return type is not sufficient to overload a method in Java.

**Overriding** is resolved at run time (subclass method). A subclass supplies its own implementation of an inherited method with a compatible signature. Dynamic method dispatch chooses the implementation based on the actual object type, not merely the reference type.

```java
class Animal { void speak() { System.out.println("..."); } }
class Dog extends Animal { @Override void speak() { System.out.println("Woof"); } }
Animal a = new Dog();
a.speak();   // Woof
```

Here, the reference variable has type `Animal`, but the object is a `Dog`. Because `speak()` is overridden, the `Dog` implementation runs. This is runtime polymorphism. Static methods are hidden rather than overridden, and private methods are not overridden because they are not inherited in the normal polymorphic sense.

## Abstract class vs interface (Java)
An **abstract class** is a class that cannot be instantiated directly and can contain abstract methods as well as implemented methods. It is useful when related classes share state or common implementation. An **interface** defines a contract that classes agree to implement. Modern Java interfaces can also contain default, static and private methods, but they do not hold ordinary per-object instance state.

|Abstract class|Interface|
|-|-|
|Can hold instance state|Constants only, no instance state|
|Has constructors|No constructors|
|Extend one|Implement many|

An abstract class can have constructors, fields, access modifiers and methods with implementation. A class can extend only one class, abstract or concrete, but it can implement multiple interfaces. Interfaces are useful for defining capabilities that unrelated classes can share.

Choose an abstract class when classes have a strong common base and need shared state or code. Choose an interface when you want to define a capability or contract without forcing an inheritance hierarchy. A class may extend an abstract class and implement several interfaces at the same time.

## Constructors and memory
A **constructor** initializes an object when it is created. It usually assigns initial values, validates arguments and establishes class invariants. A constructor has the same name as the class in Java and does not declare a return type. If no constructor is written, Java may provide a default no-argument constructor; once a constructor is declared, that automatic constructor is not provided.

- Constructors initialise objects; parent constructors run first. In Java, a subclass constructor invokes a superclass constructor, explicitly with `super(...)` or implicitly with `super()` when applicable.
- `static` members belong to the class rather than to individual objects. Java uses garbage collection to reclaim unreachable objects; C++ commonly uses destructors and RAII to manage resource lifetimes.
- C++ base classes used polymorphically need a **virtual destructor** so deleting a derived object through a base-class pointer invokes the correct destructor chain.
- **Diamond problem:** ambiguity can arise when a class inherits from the same base through two paths. C++ uses virtual inheritance to share a single virtual base subobject where appropriate.

Memory concepts often discussed in interviews include:
- **Stack:** Commonly stores method-call frames, local primitive values and references. Its exact layout depends on the language and runtime.
- **Heap:** Stores dynamically allocated objects in many runtimes. Objects can outlive the method that created them if references remain.
- **Garbage collection:** Automatically identifies and reclaims objects that are no longer reachable. It does not guarantee immediate cleanup of external resources such as files, so explicit resource management is still important.

## SOLID and design patterns
**SOLID** is a set of five object-oriented design principles that help make software easier to maintain, test and extend.

- **S – Single Responsibility Principle:** A class should have one focused responsibility or one main reason to change. For example, separate invoice calculation from invoice printing.
- **O – Open/Closed Principle:** Software entities should be open for extension but closed for modification. New behaviour should often be added through interfaces or composition rather than repeatedly editing stable code.
- **L – Liskov Substitution Principle:** Objects of a subtype should be usable wherever objects of the parent type are expected without breaking the program's correctness.
- **I – Interface Segregation Principle:** Prefer small, focused interfaces over one large interface that forces classes to implement methods they do not need.
- **D – Dependency Inversion Principle:** High-level modules should depend on abstractions rather than concrete low-level implementations. Dependency injection is one way to provide those abstractions.

Common design patterns provide reusable solutions to recurring design problems:
- **Singleton:** Restricts a class to one shared instance. It can be useful for a controlled shared service, but global state can make testing and concurrency harder.
- **Factory:** Encapsulates object creation so calling code does not need to know the concrete class being instantiated.
- **Observer:** Allows subscribers to be notified when an object changes state; useful in event systems and UI updates.
- **Strategy:** Encapsulates interchangeable algorithms behind a common interface so the algorithm can be selected at runtime.

Prefer composition (*has-a*) when inheritance isn't a true *is-a*. Composition often produces more flexible designs because an object can delegate work to other objects without becoming tightly coupled to a parent class.

## Access modifiers and encapsulation in practice
**Access modifiers** control where class members can be accessed. They help protect internal state and define the public API of a class. In Java, the main access levels are private, package-private (default), protected and public.

|Java modifier|Class|Package|Subclass|Everywhere|
|-|-|-|-|-|
|private|Yes|No|No|No|
|default|Yes|Yes|Only same package|No|
|protected|Yes|Yes|Yes|No|
|public|Yes|Yes|Yes|Yes|

The protected rule has a Java-specific nuance: access is allowed within the same package, and from subclasses in other packages under the language's protected-access rules. It is not simply public access to every subclass object.

```java
class Account {
  private int balance;
  void deposit(int x) { if (x > 0) balance += x; }
}
```

In this example, `balance` is private, so outside code cannot directly assign an arbitrary value. The `deposit` method validates the amount before changing the state. A complete class would also provide a controlled way to read the balance, such as a getter, without exposing the field itself.

Good encapsulation means keeping fields as restrictive as practical and exposing meaningful operations. It is not necessary to create a getter and setter for every field; a method should represent a valid operation and protect the object's rules.

## Association, aggregation and composition
These terms describe relationships between objects and are often represented in UML class diagrams.

|Relation|Lifetime|Example|
|-|-|-|
|Association|Independent objects that interact|Teacher, Student|
|Aggregation|Whole has parts that survive alone|Team, Player|
|Composition|Parts die with the whole|House, Room|

- **Association:** A general relationship in which objects know about or use one another. A teacher teaches students, but both can exist independently.
- **Aggregation:** A weak whole-part relationship. A team contains players, but a player can exist even if the team is dissolved or can join another team.
- **Composition:** A strong whole-part relationship in which the part's lifecycle is controlled by the whole. A room may be modelled as part of a particular house and not exist independently in that model.

The distinction is about ownership and lifecycle, not merely whether one class stores a reference to another. Real-world modelling choices depend on the requirements of the application.

## static, final, this and super
These Java keywords have different purposes and are frequently tested in interviews.

- `static` methods have no `this` and are hidden, not overridden. A static field is shared by the class rather than duplicated for each object. Static methods can directly access static members but need an object reference to access instance members.
- `final`: a variable can't be reassigned, a method can't be overridden, and a class can't be extended.
- A final list reference can still have items added to it. `final` prevents reassignment of the reference; it does not automatically make the referenced object immutable.
- `this` refers to the current object. It can distinguish instance fields from parameters and can call another constructor in the same class using `this(...)`.
- `super` accesses parent-class members and can invoke a parent constructor using `super(...)`. It is useful when a subclass overrides a method but still needs the parent's implementation.

A **static initialization block** runs when the class is initialized. An **instance initialization block** runs as part of object construction. These are less common than constructors but may appear in Java interview questions.

## Exception handling
An **exception** is an event that interrupts the normal flow of program execution. Exception handling allows a program to respond to errors and, where possible, continue safely or release resources.

```java
try { risky(); }
catch (IOException e) { log(e); }
finally { close(); }  // runs in normal and exceptional paths
```

- The `try` block contains code that may throw an exception.
- A `catch` block handles a matching exception type. More specific exception types should generally appear before broader parent types.
- `finally` is commonly used for cleanup and normally runs whether an exception occurs or not. It may not run if the process or JVM terminates abruptly.
- `throw` raises an exception; `throws` declares exceptions that a method may pass to its caller.

|Checked|Unchecked|
|-|-|
|Must be caught or declared|No such requirement|
|`IOException`|`NullPointerException`|

Checked exceptions are checked by the compiler and must be caught or declared. Unchecked exceptions are subclasses of `RuntimeException` (or `Error`) and do not have that compile-time requirement. Examples include `NullPointerException`, `ArithmeticException` and `ArrayIndexOutOfBoundsException`.

Use exceptions for exceptional conditions, not as a replacement for ordinary control flow. Avoid catching an exception and silently ignoring it. Provide useful context when rethrowing, and use try-with-resources for resources that implement `AutoCloseable`, such as streams and database connections.

## Copying, equality and immutability
Copying creates another object or value based on an existing one. The important question is whether nested objects are shared or duplicated.

- **Shallow copy** shares nested objects; **deep copy** duplicates them. If a copied object and the original both reference the same mutable list, changing the list through one reference is visible through the other in a shallow copy.
- In Java, `==` compares references for objects; `equals` compares meaning when overridden. For primitive values, `==` compares the actual values.
- Override `hashCode` with `equals`, or hash collections misbehave. Objects that are equal according to `equals()` must return the same hash code. Unequal objects may still have the same hash code.
- An **immutable** class has private final fields, no setters and defensive copies of mutable data. Its state cannot change after construction.

Immutability makes objects easier to reason about and safer to share between threads. Java's `String` is a familiar immutable class. To create an immutable class, prevent uncontrolled access to mutable fields, validate constructor arguments, avoid exposing mutable internal objects, and ensure methods do not change the object's state.

When comparing objects in interviews, explain the difference between identity (whether two references point to the same object) and logical equality (whether two objects represent the same value).
