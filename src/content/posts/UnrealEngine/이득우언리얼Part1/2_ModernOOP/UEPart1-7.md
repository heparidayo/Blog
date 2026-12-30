---
title: 'UE5 OOP 정리'
published: 2026-02-06
description: '언리얼에서 주로 사용하는 Interface, Composition, Delegate와 발행-구독(Pub/Sub) 패턴을 어떻게 활용하는지 정리'
image: '' 
tags: [Unreal Engine, C++, OOP]
category: 'Unreal Engine'
draft: false 
lang: 'ko'
---

> "이득우의 언리얼 프로그래밍 Part1 - 언리얼 C++의 이해" 학습 내용을 정리한 강의 노트입니다.   
> 옵시디언에 정리한 마크다운 문서라 블로그 마크다운 양식에 일부 맞지 않을 수 있습니다.

## 1. Interface

---

### 강의 목표
- 언리얼 C++ 인터페이스 클래스를 사용해 안정적으로 클래스를 설계하는 기법 학습

### 이론
#### Interface
- 객체가 반드시 구현해야 할 행동을 지정하는 데 활용하는 타입
- 다형성(Polymorphism)의 구현, 의존성이 분리(Decouple)된 설계에 유용하게 활용

#### UE 게임 콘텐츠 오브젝트 설계 예시
![alt text](image.png)

- 월드에 배치되는 모든 오브젝트(움직이지 않는 것도 포함) : Actor
- 움직이는 오브젝트 : Pawn
- 길찾기 시스템을 반드시 사용하면서 움직이는 오브젝트 : `INavAgentInterface` 인터페이스를 구현한 Pawn

#### 언리얼 Interface 특징
- 인터페이스를 생성하면 두 개의 클래스가 생성됨
  - U로 시작하는 타입 : `UInterface` 클래스 (타입 정보 제공)  
  - I로 시작하는 Interface 타입 : `IInterface` (실질적인 설계 및 구현)-
- U타입 클래스 정보는 런타임시 인터페이스 구현 여부 파악 용으로만 사용
  - 실제로 U타입 클래스를 작업할 필요 X
- 인터페이스 구성 및 구현은 I 클래스에서 진행

### 실습

아래 클래스 구조를 직접 구현해보자.
![alt text](image-1.png)

#### 1. 전 프로젝트 소스 코드 불러오기

- `UnrealInterface`라는 새 프로젝트 생성
- 외부 프로젝트에 만들어둔 `MyGameInstance.h` 와 `MyGameInstance.cpp`를 현재 프로젝트 폴더로 옮긴 후, UE에서 **Tools -> Refresh Visual Studio Project**를 하면 VS에 뜨긴 하지만 컴파일 에러가 발생
- `MyGameInstance.h` 코드 구조를 보면:

```cpp
class OBJECTREFLECTION_API UMyGameInstance : public UGameInstance

```
- 현재 프로젝트에 맞게 `_API` 매크로를 변경할 필요가 있음
  - `OBJECTREFLECTION_API` -> `UNREALINTERFACE_API`
- 언리얼 엔진이 어떤 식으로 빌드하는지는 이후 강좌에서 다룸

#### 2. 클래스 설계

- Person 클래스 생성
- 상속받는 클래스 3개 생성
  - Student
  - Teacher
  - Staff

Person 객체는 생성자, getter/setter, Name 프로퍼티 보유    
**Person.h**
```cpp
UCLASS()
class UNREALINTERFACE_API UPerson : public UObject
{
	GENERATED_BODY()

public:
	UPerson();

	FORCEINLINE FString& GetName() { return Name; }
	FORCEINLINE void SetName(const FString& InName) { Name = InName; } // 복사 1회 발생

protected:
	UPROPERTY()
	FString Name;
};

```

TArray로 묶어주고 `Person`을 상속받는 객체 3개를 출력해보자.   
**MyGameInstance.cpp**

```cpp
UE_LOG(LogTemp, Log, TEXT("==============================="));
TArray<UPerson*> Persons = 
	{ NewObject<UStudent>(), NewObject<UTeacher>(), NewObject<UStaff>() };

for (const auto Person : Persons)
{
	UE_LOG(LogTemp, Log, TEXT("구성원 이름 : %s"), *Person->GetName());
}

```
**실행 결과**
```bash
LogTemp: ===============================
LogTemp: 구성원 이름 : 학생
LogTemp: 구성원 이름 : 선생님
LogTemp: 구성원 이름 : 직원
LogTemp: ==============================

```

---

#### 3. 인터페이스

##### 3-1. 인터페이스 정의

인터페이스를 추가해보자.
- 인터페이스를 상속받으면, 추상화 부분을 무조건 구현해야 한다.
- C++ 인터페이스는 보통 순수 가상 함수(Pure Virtual Function)로 구현을 강제하지만, 언리얼 인터페이스는 내부에 기본 함수 구현을 넣을 수도 있다.   

**LessonInterface.h**
```cpp
class UNREALINTERFACE_API ILessonInterface
{
	GENERATED_BODY()
public:
	virtual void DoLesson()
	{
		UE_LOG(LogTemp, Log, TEXT("수업에 입장합니다."));
	}
};

```

##### 3-2. 인터페이스 구현 (상속 및 오버라이드)

- `Student`와 `Teacher` 클래스에 인터페이스를 상속받고 기능을 구현한다.
- `Staff`는 인터페이스를 상속받지 않는다.

**Student.h / Teacher.h**
```cpp 
UCLASS()
class UNREALINTERFACE_API UStudent : public UPerson, public ILessonInterface
{
	GENERATED_BODY()
public:
	virtual void DoLesson() override
	{
		UE_LOG(LogTemp, Log, TEXT("%s님은 수업을 듣습니다."), *Name);
	}
};

UCLASS()
class UNREALINTERFACE_API UTeacher : public UPerson, public ILessonInterface
{
	GENERATED_BODY()
public:
	virtual void DoLesson() override
	{
		UE_LOG(LogTemp, Log, TEXT("%s님은 가르칩니다."), *Name);
	}
};

```

##### 3-3. 인터페이스 검사 : Cast<T>()

- `Cast<T>()`를 통해 인터페이스를 상속받고 있는지 검사가 가능하다.

**MyGameInstance.cpp**

```cpp
// 형변환으로 검사
for (const auto Person : Persons)
{
	ILessonInterface* LessonInterface = Cast<ILessonInterface>(Person);
	if (LessonInterface)
	{
		UE_LOG(LogTemp, Log, TEXT("%s님은 수업에 참여할 수 있습니다."), *Person->GetName());
		LessonInterface->DoLesson();
	}
	else
	{
		UE_LOG(LogTemp, Log, TEXT("%s님은 수업에 참여할 수 없습니다."), *Person->GetName());
	}
}

```

**실행 결과**

```bash
LogTemp: 학생님은 수업에 참여할 수 있습니다.
LogTemp: 학생님은 수업을 듣습니다.

LogTemp: 선생님님은 수업에 참여할 수 있습니다.
LogTemp: 선생님님은 가르칩니다.

LogTemp: 직원님은 수업에 참여할 수 없습니다.

```

*(참고: `DoLesson()` 내부에서 `Super::DoLesson()`을 호출하지 않았으므로 "수업에 입장합니다" 로그는 출력되지 않고 오버라이드된 로그만 출력됨. 만약, 인터페이스의 구현부 출력이 필요하면 `Super`로 추가할 것)*

### 정리

- `interface`는 클래스가 반드시 구현해야 하는 기능을 지정하는 데 사용된다.
- C++은 기본적으로 다중 상속을 지원하지만, 언리얼 C++에서는 `interface`를 사용하여 축소된 다중상속(단일 상속 + 다중 인터페이스 구현) 형태로 설계하는 것이 향후 유지보수에 유리하다.
- `interface` 생성 시 두 개의 클래스(`UInterface`, `IInterface`)가 생성된다.
- 언리얼 인터페이스는 `abstract` 타입으로 강제되지 않으며, 내부에 기본 함수 동작을 구현할 수 있다.

## 2. Composition

### 강의 목표

- 언리얼 C++의 컴포지션 기법을 사용해 오브젝트의 포함 관계를 설계한다.
- 언리얼 C++이 제공하는 열거형(Enum) 타입의 선언과 메타데이터 활용 방법을 학습한다.
    

### 컴포지션 (Composition)
객체 지향 설계에서 상속이 가진 `Is-A` 관계에만 의존해서는 복잡한 기능을 설계하고 유지 보수하기 어렵다.

![alt text](image-2.png)

- 컴포지션은 `Has-A` 관계를 구현하는 설계 방법이다. 복합적인 기능을 가진 거대한 클래스를 상속으로만 처리하지 않고, 필요한 기능을 가진 부품(오브젝트)을 조립해서 만든다.
    

![alt text](image-3.png)

- 하나의 언리얼 오브젝트에는 항상 클래스 기본 오브젝트인 `CDO(Class Default Object)`가 존재한다.
- 언리얼 오브젝트에 다른 언리얼 오브젝트를 조합(Composition)할 때, CDO 생성 시점에 따라 두 가지 선택지가 존재한다.
    - `생성자` CDO 생성 시점에 미리 산하 오브젝트를 생성해 조합한다. (`CreateDefaultSubobject` API 활용)
    - `런타임` CDO에는 빈 포인터만 두고, 런타임(게임 실행 중)에 필요할 때 오브젝트를 생성해 조합한다. (`NewObject` API 활용)
        
- 언리얼 오브젝트 간의 컴포지션 관계 용어
    - `SubObject` 내가 소유한 산하 언리얼 오브젝트 (그림의 보라 상자 → 초록 상자)
    - `Outer` 나를 소유한 상위 언리얼 오브젝트 (그림의 초록 상자 → 보라 상자)
        

### 실습

#### 1. Card 클래스 생성 (Enum 활용)

언리얼 엔진의 리플렉션 기능을 활용하기 위해 `UENUM` 매크로와 `UMETA`를 사용한다.
**Card.h**
```cpp
UENUM()
enum class ECardType : uint8
{
	Student = 1 UMETA(DisplayName = "For Student"),
	Teacher UMETA(DisplayName = "For Teacher"),
	Staff UMETA(DisplayName = "For Staff"),
	Invalid
};
```
- `UCard` 클래스 생성 및 `ECardType` 멤버 변수 추가
- CardType에 대한 Getter/Setter 구현
    

#### 2. Person has-a Card (컴포지션 구현)

`Person` 클래스가 `Card` 객체를 소유하도록 구현한다.

**Person.h**
```cpp
UCLASS()
class UNREALCOMPOSITION_API UPerson : public UObject
{
	GENERATED_BODY()

public:
	UCard* GetCard() const { return Card; }
	void SetCard(UCard* InCard) { Card = InCard; }

protected:
	// Person has-a Card
	// 언리얼 5부터는 원시 포인터 대신 TObjectPtr<T> 사용 권장
	UPROPERTY()
	TObjectPtr<UCard> Card; 
	
	// class UCard* Card; // 언리얼 4 방식
};
```

- `TObjectPtr` 언리얼 5로 넘어오면서 `UPROPERTY`로 지정된 멤버 변수는 원시 포인터 대신 `TObjectPtr` 래퍼 클래스를 사용하는 것으로 변경되었다. (에디터 빌드 시 동적 로딩 등 이점 제공, 런타임에서는 원시 포인터와 동일)
    

#### 3. GameInstance에서 활용

##### 컴포지션 객체 접근

**MyGameInstance.cpp**
```cpp
const UCard* OwnCard = Person->GetCard();
if (OwnCard)
{
	ECardType CardType = OwnCard->GetCardType();
	UE_LOG(LogTemp, Log, TEXT("%s님이 소유한 카드 종류 %d"), *Person->GetName(), (int32)CardType);
}
```

##### Enum 메타데이터 접근 (리플렉션)

`FindObject`를 사용해 열거형의 메타 정보(`UMETA`로 지정한 DisplayName)를 가져올 수 있다.

**MyGameInstance.cpp**
```cpp
const UEnum* CardEnumType = FindObject<UEnum>(nullptr, TEXT("/Script/UnrealComposition.ECardType"));
if (CardEnumType)
{
	// Enum의 Value를 통해 DisplayName(MetaData)을 문자열로 추출
	FString CardMetaData = CardEnumType->GetDisplayNameTextByValue((int64)CardType).ToString();
	UE_LOG(LogTemp, Log, TEXT("%s님이 소유한 카드 종류: %s"), *Person->GetName(), *CardMetaData);
}
```

##### 출력 결과
```
LogTemp: ===============================
LogTemp: 학생님이 소유한 카드 종류 1
LogTemp: 선생님님이 소유한 카드 종류 For Teacher
LogTemp: 직원님이 소유한 카드 종류 For Staff
```

### 정리

- 언리얼 C++는 객체 간의 포함 관계(Has-A)를 구현하는 컴포지션 패턴을 지원한다.
- 생성자 단계에서 `CreateDefaultSubobject`를 사용해 필수적인 SubObject를 미리 생성하고 조립할 수 있다.
	- `SubObject` 내가 소유한 하위 오브젝트
	- `Outer` 나를 소유한 상위 오브젝트
- `TObjectPtr`는 UE5부터 도입된 표준 객체 포인터 래퍼 클래스이다. (헤더에서 `TObjectPtr<UCard> Card;` 형태로 선언하여 컴포지션 구현)
- `enum class`와 `UMETA`매크로를 조합하면 열거형의 메타 정보를 런타임에 활용 가능하다.

## 3. Delegate & Pub/Sub

### 강의 목표

- 느슨한 결합의 장점과 이를 편리하게 구현하도록 도와주는 델리게이트의 이해
- 발행 구독 디자인 패턴의 이해
- 언리얼 델리게이트를 활용한 느슨한 결합의 설계와 구현의 학습
### Delegate

이전에 배운 컴포지션(Composition)은 강한 결합 관계를 가진다.   
델리게이트(Delegate)는 약한 결합 관계를 가지며, 주로 구독자 패턴(Observer Pattern)을 구현할 때 사용한다.
- 언리얼 Delegate [공식 문서](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/delegates-and-lamba-functions-in-unreal-engine?application_version=5.1)

### 발행 구독 디자인 패턴 (Pub/Sub)

![alt text](image-4.png)

- 푸시(Push) 형태의 알림(Notification)을 구현하는데 적합한 디자인 패턴
- `발행자(Publisher)`와 `구독자(Subscriber)`로 구분
    - 콘텐츠 제작자는 콘텐츠를 생산한다.
    - 발행자는 콘텐츠를 배포한다.
    - 구독자는 배포된 콘텐츠를 받아 소비한다.
    - 제작자와 구독자가 서로를 몰라도, 발행자를 통해 콘텐츠를 생산하고 전달할 수 있다.
- 장점
    - 제작자, 구독자는 서로를 모르기 때문에 `느슨한 결합(Loose Coupling)`으로 구성된다.
    - 유지 보수가 쉽고, 유연하게 활용될 수 있으며, 테스트가 쉬워진다.
    - 시스템 스케일을 유연하게 조절할 수 있으며(Scalability), 기능 확장(Extensibility)이 용이하다.

### 실습 시나리오

![alt text](image-5.png)
- `학사정보 (CourseInfo)` `학생(Student)`
    - 학교는 학사 정보를 관리한다.
    - 학사 정보가 변경되면 자동으로 학생에게 공지한다.
    - 학생은 학사 정보의 알림 구독을 해지할 수 있다.
- 시나리오 흐름
    - 학사 정보 시스템과 3명의 학생이 존재한다.
    - 시스템에서 학사 정보를 변경한다.
    - 학사 정보가 변경되면 알림을 구독한 학생들에게 변경 내용을 자동으로 전달한다.

### 언리얼 델리게이트 선언 시 고려사항

- 인자의 수와 각각의 타입을 설계
    - 일대일?
    - 일대다?
        
- 프로그래밍 환경 설정
    - Only C++?
    - UFUNCTION으로 지정된 블루프린트(BP) 함수와 함께 사용?
        
- 어떤 함수와 연결할 것인가?
    - 클래스 외부에 설계된 C++ 함수?
    - 전역에 설계된 정적 함수?
    - 언리얼 오브젝트의 멤버 함수? (보통 이 방식을 사용)
        

##### 매크로 구조

`DECLARE_{델리게이트유형}DELEGATE{함수정보}`

- 델리게이트 유형
    - `DECLARE_DELEGATE` (일대일)
    - `DECLARE_MULTICAST` (일대다)
    - `DECLARE_DYNAMIC` (블루프린트 연동, 일대일)
    - `DECLARE_DYNAMIC_MULTICAST` (블루프린트 연동, 일대다)
        
- 함수 정보
    - `DECLARE_DELEGATE`
    - `DECLARE_DELEGATE_OneParam`
    - `DECLARE_DELEGATE_RetVal_ThreeParams`
    - 최대 9개 파라미터까지 지원
        

### 실습

#### 설계 내용

- 학사정보 변경 시 `학교명`, `내용`을 학생에게 전달해야 함 -> 2개의 인자
- 변경된 학사 정보는 다수 인원을 대상으로 발송해야 함 -> MULTICAST
- 오직 C++ 프로그래밍에서만 사용 -> DYNAMIC 사용 X
    

결론: `DECLARE_MULTICAST_DELEGATE_TwoParams` 매크로 사용

#### 1. CourseInfo

- **발행자 (Publisher)** 역할
- 델리게이트를 정의하고, 학사 정보가 변경될 때 `Broadcast`로 알림을 발행한다.

**CourseInfo.h**
```cpp
// delegate 매크로 선언
DECLARE_MULTICAST_DELEGATE_TwoParams(FCourseInfoOnChangedSignature, const FString&, const FString&);

UCLASS()
class UNREALDELEGATE_API UCourseInfo : public UObject
{
    GENERATED_BODY()
public:
    UCourseInfo();

    // 델리게이트 멤버 변수 선언
    FCourseInfoOnChangedSignature OnChanged;
    
    // 외부에서 학사정보 변경 요청 시 호출되는 함수
    void ChangeCourseInfo(const FString& InSchoolName, const FString& InNewContents);

private:
    FString Contents;
};
```

**CourseInfo.cpp**
```cpp
UCourseInfo::UCourseInfo()
{
    Contents = TEXT("기존 학사 정보");
}

void UCourseInfo::ChangeCourseInfo(const FString& InSchoolName, const FString& InNewContents)
{
    // 5. 학사 정보 내용 업데이트
    Contents = InNewContents;
    
    UE_LOG(LogTemp, Log, TEXT("[CourseInfo] 학사 정보가 변경되어 알림을 발송합니다."));
    
    // 6. 델리게이트를 통해 알림 발행 (구독자들에게 방송)
    OnChanged.Broadcast(InSchoolName, Contents);
}
```

#### 2. Student
- **구독자 (Subscriber)** 역할
- 발행자(CourseInfo)가 알림을 보내면 자신이 등록한 함수(`GetNotification`)를 자동으로 호출받는다.   

**Student.h**
```cpp
UCLASS()
class UNREALDELEGATE_API UStudent : public UObject
{
    GENERATED_BODY()

public:
    // 알림을 받을 함수
    void GetNotification(const FString& School, const FString& NewCourseInfo);
private:
    FString Name;
};
```

**Student.cpp**
```cpp
// 7. 모든 구독자 학생들이 알림을 받음
void UStudent::GetNotification(const FString& School, const FString& NewCourseInfo)
{
    UE_LOG(LogTemp, Log, TEXT("[Student] %s 님이 %s로부터 받은 메시지 : %s"), *Name, *School, *NewCourseInfo);
}
```

#### 3. MyGameInstance

- **조율자 (Coordinator)** 역할
- 발행자와 구독자를 연결해주는 역할을 한다.
    - `CourseInfo`를 생성
    - `Student`들을 생성한다. (여기서는 3개)
    - Student들을 CourseInfo의 델리게이트에 바인딩(구독)시킨다.
- 유일하게 두 클래스(`CourseInfo`, `Student`)를 모두 `include`한다.

**MyGameInstance.h**
```cpp
private:
    UPROPERTY()
    TObjectPtr<class UCourseInfo> CourseInfo;
```

**MyGameInstance.cpp**
```cpp
void UMyGameInstance::Init()
{
    Super::Init();

    // CourseInfo는 MyGameInstance의 SubObject가 되고
    // MyGameInstance는 CourseInfo의 Outer가 됨
    // 1. Composition 관계로 CourseInfo 생성 (발행자)
    CourseInfo = NewObject<UCourseInfo>(this); 

    UE_LOG(LogTemp, Log, TEXT("==============================="));

    // 2. Student 객체 생성 (구독자)
    UStudent* Student1 = NewObject<UStudent>(this);
    Student1->SetName(TEXT("학생1"));
    UStudent* Student2 = NewObject<UStudent>(this);
    Student2->SetName(TEXT("학생2"));   
    UStudent* Student3 = NewObject<UStudent>(this);
    Student3->SetName(TEXT("학생3"));   
    
    // 3. 모든 학생을 구독자로 등록 (Binding)
    CourseInfo->OnChanged.AddUObject(Student1, &UStudent::GetNotification);
    CourseInfo->OnChanged.AddUObject(Student2, &UStudent::GetNotification);
    CourseInfo->OnChanged.AddUObject(Student3, &UStudent::GetNotification);

    FString SchoolName = TEXT("언리얼대학교");
    
    // 4. 발행자에게 정보 변경 요청 (이벤트 발생 트리거)
    CourseInfo->ChangeCourseInfo(SchoolName, TEXT("변경된 학사 정보"));
}
```

#### 출력 결과
```
LogTemp: ===============================
LogTemp: [CourseInfo] 학사 정보가 변경되어 알림을 발송합니다.
LogTemp: [Student] 학생3 님이 언리얼대학교로부터 받은 메시지 : 변경된 학사 정보
LogTemp: [Student] 학생2 님이 언리얼대학교로부터 받은 메시지 : 변경된 학사 정보
LogTemp: [Student] 학생1 님이 언리얼대학교로부터 받은 메시지 : 변경된 학사 정보
```

#### 전체 흐름 요약
1. `MyGameInstance`: `CourseInfo` 생성 (발행자 준비)
2. `MyGameInstance`: `Student` 객체 생성 (구독자 준비)
3. `MyGameInstance`: 학생들을 `CourseInfo.OnChanged` 델리게이트에 구독자로 등록 (`AddUObject`)
4. `CourseInfo`: 학사 정보 변경 시 델리게이트 `Broadcast` 실행 (모든 학생에게 발행)
5. `Student`: 등록된 함수 `GetNotification` 자동 호출 (구독자 알림 수신)

### 정리

##### 델리게이트 vs 컴포지션

- **델리게이트**: **느슨한 결합** (기능적 의존성 제거, 구독자 패턴 활용)
- **컴포지션**: **강한 결합** (객체의 생성과 소멸 주기를 완전히 소유)
    

##### 느슨한 결합 (Loose Coupling)의 장점

- 향후 시스템 변경 사항에 대해 손쉽게 대처할 수 있다.
- 발행-구독 모델의 이점
    - 클래스는 자신이 해야 하는 작업에만 집중 가능
    - 외부 변경 사항에 영향을 받지 않음
    - 자신의 기능을 확장해도 다른 모듈에 영향을 주지 않음

##### 언리얼 C++ 델리게이트 선언시 생각할 점

적합한 매크로를 선택하기 위해 다음을 고려한다
1. **인자의 개수**: 파라미터가 몇 개 필요한가?
2. **동작 방식**: 1:1 통신인가, 1:N(Multicast) 통신인가?
3. **블루프린트 연동**: 에디터/BP에서 접근이 필요한가? (Dynamic 필요 여부)

##### 기타: UML에서의 표기
- 따로 번외편에서 정리.
