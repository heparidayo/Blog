---
title: 'UE5 UObject 정리'
published: 2026-01-31
description: '언리얼 오브젝트와 기본 설정 정리'
image: '' 
tags: [Unreal Engine, C++, Setup]
category: 'Unreal Engine'
draft: false 
lang: 'ko'
---

> "이득우의 언리얼 프로그래밍 Part1 - 언리얼 C++의 이해" 학습 내용을 정리한 강의 노트입니다.   
> 옵시디언에 정리한 마크다운 문서라 블로그 마크다운 양식에 일부 맞지 않을 수 있습니다.

## 1. UE C++ 환경 설정

> 강의 시작 전, 언리얼과 VS세팅에 관한 내용 정리입니다.

### 강의 목표
- 언리얼 C++ 프로그래밍을 위한 개발 환경 설정
- 앞으로 강의에 사용할 프로그래밍 환경 구성 학습

### 개발 환경 설정
#### Visual Studio 설정
- Visual Studio
- UE 5.7.2
  - 디버깅을 위한 에디터 심볼 (현재는 필수 x)
  - Rider가 VS보다 빠르다고 한다. (디버깅에는 VS가 유리)
- Development Editor 좌측쯤을 우클릭해서 common으로 변경, 해당 부분 너비를 늘려준다.
- 언리얼 새 프로젝트 -> Blank -> 이름은 "HelloUnreal" 에 C++로 생성
- C++ 매크로 자동 들여쓰기를 방지하기 위해 visualcommander와 ue4vstool 설치 
  - (언리얼4 기준. 필수 아닌듯)   
  - https://vlasovstudio.com/visual-commander/

#### 언리얼 클래스 추가
- tools -> add c++ class 로 클래스를 추가하자.
![alt text](<Pasted image 20260130214206.png>)
생성 후, VS로 가보면 Games/HelloUnreal에 `MyGameInstance.cpp`와 `MyGameInstance.h`가 생겨있다.

##### 언리얼 Maps 끄기
- 게임을 시작할때 오픈월드 맵과 같은 연산은 아직 불필요하다.
- 아래와 같이 전부 Clear 해서 날려주자. 
![alt text](<Pasted image 20260131012949.png>)
![alt text](<Pasted image 20260131013004.png>)
##### 언리얼 Game Instance Class (싱글톤)
![alt text](<Pasted image 20260131012509.png>)
- 위 사진과 같이 Game Instance Class를 우리가 만든 MyGameInstance로 변경

### 언리얼 코드 컴파일 방법
- 헤더 파일에 변경이 발생 - 에디터를 끄고 비주얼 스튜디오에서 컴파일
- 소스 파일에만 변경이 발생 - 라이브 코딩으로 컴파일 (ctrl + alt + F11)

### GameInstance 클래스
#### Init() 원형
![alt text](<Pasted image 20260130232133.png>)

#### 헤더 선언
- public 으로 virtual void Init() override
- 오버라이딩 해주자.
![alt text](<Pasted image 20260131013704.png>)
#### 구현
- 먼저 `Super` 키워드를 반드시 사용해서 부모 클래스 로직을 실행한다.
- 그 후, `UE_LOG()` 로직 찍는다.
- 이때 `TEXT()` 매크로를 이용해야 한글과 같은 2byte 문자를 사용할때 문제가 안생긴다.
![alt text](<Pasted image 20260131013753.png>)
#### 결과
- 아래와 같이 LogTemp: 에 로그가 찍힌걸 볼 수 있다.
![alt text](<Pasted image 20260131013320.png>)

### 정리
"Hello Unreal!" 로그를 출력하기까지의 과정은 다음과 같았다. 
1. 언리얼 엔진 설치 & 프로그래밍 환경 구축
2. 언리얼 에디터 클래스 추가
3. 언리얼 C++ 클래스 상속 & 오버라이딩
4. 언리얼 엔진 문자열 처리 : `TEXT()` 매크로
5. `GameInstance`클래스 적용 & 로그 확인

## 2. UE C++ 표준 Docs

> 이번 노트는 언리얼 표준 컨벤션을 요약 정리한 내용입니다.

### 강의 목표
- 프로그래밍을 시작하기 전에 알아두어야 할 언리얼 C++ 코딩 표준 이해
- 언리얼 C++ 코딩 표준에서 주의할 점 확인

### 구글 & 언리얼 C++ 코딩 표준 URL
- [구글](https://google.github.io/styleguide/cppguide.html)
- [언리얼](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/epic-cplusplus-coding-standard-for-unreal-engine?application_version=5.7)

### 클래스 체계
`public` 구현을 먼저 선언한 후 클래스의 `private` 구현이 뒤따라야 한다.

### 명명 규칙
- 파스칼 케이싱 (Pascal Casing) 사용
- U A S E b F 등의 접두어 활용
  - `UObject` `U` 
  - `AActor` `A`
  - `Swidget` `S` : Slate 라는 UI전용 클래스
  - `enum` `E`
  - `bool` `b` : 소문자
    	- ex: `bPendingDestrction`
- 그 외 대부분의 클래스는 접두사 `F`

### 포터블 C++ 코드 (ex: int)
- `int` 및 부호 없는 `int`타입은 플랫폼에 따라 크기가 다를 수 있다.
- 주요 타입은 아래와 같이 크기를 [표기](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/epic-cplusplus-coding-standard-for-unreal-engine?application_version=5.7#%ED%8F%AC%ED%84%B0%EB%B8%94c++%EC%BD%94%EB%93%9C)해준다.
	- `TCHAR` - character(문자) (TCHAR 크기 추정 금지)
	- `uint8` - unsigned byte(부호 없는 바이트) (1바이트)
	- `int8` - signed byte(부호 있는 바이트) (1바이트)
	- `uint16` - unsigned shorts(부호 없는 short) (2바이트)
	- `int16` - signed short(부호 있는 short) (2바이트)
	- `uint32` - unsigned int(부호 없는 int) (4바이트)
	- `int32` - signed int(부호 있는 int) (4바이트)
	- `uint64` - unsigned quad word(부호 없는 쿼드 단어) (8바이트)
	- `int64` - signed quad word(부호 있는 쿼드 단어) (8바이트)
	- `PTRINT` - 포인터를 가질 수 있는 정수(PTRINT 크기 추정 금지)

### Const 정확도
- `const` 가능하면 붙여주기
- 그 외에 아래와 같은 경우에도 `const` 활용 

#### 1. 루프
```cpp
TArray<FString> StringArray;
for (const FString& : StringArray)
{
    // 이 루프의 바디는 StringArray를 수정하지 않습니다.
}
```

#### 2. 포인터 자체에 const
```cpp
	// 데이터 수정은 가능하나, 포인터에 증감 연산자 사용은 불가함
    T* const Ptr = ...;
    
    // X 틀림
    T& const Ref = ...;
```

#### 3. 데이터에 const
```cpp
	// X [복사] 나쁜 예 - const 배열 반환 
    const TArray<FString> GetSomeArray();
    
    // [읽기] 좋은 예 - const 배열로의 레퍼런스 반환
    const TArray<FString>& GetSomeArray();
    
    // [읽기] 좋은 예- const 배열로의 포인터 반환
    const TArray<FString>* GetSomeArray();
    
    // X [나쁜 예 - const 배열로의 const 포인터 반환 (포인터/데이터 모두 const)
    const TArray<FString>* const GetSomeArray();
```

### 예시 포맷
규칙에 맞춰 코드를 작성하면, `JavaDoc`기반으로 자동 문서화 가능

### 최신 C++ 문법
- 언리얼 엔진은 기본적으로 C++ 20 버전으로 컴파일
- 아래에 지원되는 최신 C++ 컴파일러 기능으로 명시된 것 이외에는 신증하게 사용

#### static_assert
`static_assert` 키워드는 컴파일 시간 조건 검증을 위해 사용 가능
- 조건이 거짓이면 컴파일 자체를 실패, 잘못된 코드가 실행 파일로 만들어지지 않도록 차단
```cpp
// 기본 문법
static_assert(조건식, "에러 메시지");
```
```cpp
// 1. [타입 크기 검증] 네트워크 패킷은 반드시 64바이트여야 한다
struct FMyPacket
{
    int32 Data[16];
};

static_assert(sizeof(FMyPacket) == 64, "FMyPacket must be 64 bytes!");

// 2. [템플릿 타입 제약]
template<typename T>
void ProcessValue(T Value)
{
    static_assert(std::is_integral<T>::value, "T must be an integral type");
    // 정수형 타입만 허용
}

// 3. [엔진 내부 규칙 강제] UObject 파생 클래스만 허용
template<typename T>
class TMyManager
{
    static_assert(TIsDerivedFrom<T, UObject>::IsDerived, "T must derive from UObject");
};
```
#### override & final
사용을 강력히 권합니다.

#### nullptr
C 스타일의 `NULL` -> `nullptr`을 사용

#### auto
`auto`는 왠만하면 사용하지 말기
- 변수에 람다 바인딩
- 이터레이터 타입이 장황해 가독성에 악영향을 끼칠때 `auto it2 = names.begin();
`
- (고급 ?) 템플릿 코드에서 표현식의 타입을 쉽게 식별 못할때

#### 범위 기반 for
사용을 추천합니다.
```cpp
TMap<FString, int32> MyMap;
    
    // 기존 스타일
    for (auto It = MyMap.CreateIterator(); It; ++It)
    {
        UE_LOG(LogCategory, Log, TEXT("Key: %s, Value: %d"), It.Key(), *It.Value());
    }
    
    // 새 스타일
    for (TPair<FString, int32>& Kvp : MyMap)
    {
        UE_LOG(LogCategory, Log, TEXT("Key: %s, Value: %d"), *Kvp.Key, Kvp.Value);
    }

```


#### 강 - 타입 Enum
가능하면 `enum class` 를 사용
```cpp
 // 기존 열거형
    UENUM()
    namespace EThing
    {
        enum Type
        {
            Thing1,
            Thing2
        };
    }
    
    // 새 열거형
    UENUM()
    enum class EThing : uint8
    {
        Thing1,
        Thing2
    }
```

#### 디폴트 멤머 이니셜라이저
```cpp
class UTeaOptions : public UObject
{
    GENERATED_BODY()

public:
    UPROPERTY()
    int32 MaximumNumberOfCupsPerDay = 10;   // ← 여기서 바로 초기화
};
```
위와 같이 바로 초기화 하면, 생성자에서 멤버 초기화가 필요 없다. 

- 엔진 코드: 디폴트 멤머 이니셜라이저 자주 사용 X
- 게임 코드: 개발자가 직접 관리하니, 가독성 & 편의성 측면에서 자주 사용 O
- `config` `INI`환경설정 파일을 통해 관리 하는것도 권장

#### 물리적 종속성 (Physical Dependencies)
1. 파일 이름 : 접두사 X `UScene.cpp` -> `Scene.cpp`
2. 헤더 관리
	1. 모든 헤더에 `#pragma once`넣어 중복 include 방지
	2. 헤더가 늘어나면 컴파일 시간이 증가 (가능하면 적게 include)

#### 캡슐화
가능하면 `private`으로 선언, `getter/setter`로 접근

#### 일반적인 스타일 문제
- 문자열은 꼭 `TEXT()` 매크로 사용
- 포인터 선언은 무조건 `FShaderType* Ptr` 구조로
	- `Find In Files`검색에 용이
- 헤더에 특수한 스태틱 변수 정의 X
```cpp
// SomeModule.h
static const FString GUsefulNamedString = TEXT("String"); // 각 cpp파일에서 복사본이 생김

// 위 헤더를 참조하는 모든 인스턴스들이 컴파일 됨
// 아래와 같이 개선해야함

// SomeModule.h
extern SOMEMODULE_API const FString GUsefulNamedString; // 링크 단계에서 찾으라고 명시

// SomeModule.cpp
const FString GUsefulNamedString = TEXT("String");
```

#### API 디자인 가이드라인
##### 부울 함수 파라미터 피하기
- 호출하는 쪽에서 `flase`, `ture`가 각각 무엇을 의미하는지 알기 어려움
- API 확장성이 부족함
```cpp
MakeCupOfTea(Tea, false, true, true);
MakeCupOfTea(Tea, false, true, true, false, true, ...);
```
- (개선) 열거형 플래그 사용
```cpp
enum class ETeaFlags
{
    None,
    Milk  = 0x01,
    Sugar = 0x02,
    Honey = 0x04,
    Lemon = 0x08
};
ENUM_CLASS_FLAGS(ETeaFlags)

FCup* MakeCupOfTea(FTea* Tea, ETeaFlags Flags = ETeaFlags::None);

// 호출 예시
FCup* Cup = MakeCupOfTea(Tea, ETeaFlags::Milk | ETeaFlags::Honey);
```

##### 인터페이스 클래스 규칙
- 접두사 `I` 활용
- 멤버 변수 X
- 항상 추상형
```cpp
// 리플렉션용 껍데기
UINTERFACE(MinimalAPI)
class UDrinkable : public UInterface
{
    GENERATED_BODY()
};

// 실제 인터페이스
class IDrinkable
{
public:
    virtual void Drink() = 0; // 반드시 구현해야 하는 계약
};


// 실제 구현 클래스 UCup
UCLASS()
class UCup : public UObject, public IDrinkable
{
    GENERATED_BODY()

public:
    virtual void Drink() override
    {
        UE_LOG(LogTemp, Log, TEXT("Cup is being drunk!"));
    }
};
```

### 정리
1. `public` 에서 `private로` 이어지는 클래스 체계 (Organization) 준수
2. 명명 규칙
	1. 파스칼 케이싱(Pascal Casing)
	2. 소문자를 가급적 사용하지 말고, 공백 및 언더스코어 없음
	3. 모든 클래스와 구조체에는 고유 접두사
3. 코드의 명확성
	1. 파라미터에 가급적 `In` `Out` 접두사
	2. `const` 지시자 (directive) 적극적 활용
	3. 레퍼런스를 통한 복사 방지
	4. `auto` 키워드 가급적 자제
4. Find In Files 활용
5. 헤더 파일 및 `#include`구문 의존성 최소화 시켜 주의 깊게 다루기

## 3. 기본타입과 문자열

> 이번 노트는 언리얼 표준 컨벤션을 요약 정리한 내용입니다.

### 강의 목표
- 언리얼 환경에서 알아두어야 할 기본 타입과 고려할 점
- 캐릭터 인코딩 시스템에 대한 이해
- 언리얼 C++이 제공하는 다양한 문자열 처리 방법과 내부 구성의 이해

---
### 언리얼 C++ 기본 타입
#### int32
- 언리얼은 `int`를 사용하지 않고 `int32`를 사용함
#### float & double
- 국제 표준으로 4byte 8byte가 정의되어 있기때문에
- `float` `double` 그대로 사용
#### bool
- `bool`은 크기가 명확하지 않음
- 헤더에는 가급적 `uint8` 타입을 사용한다. but) 1byte는 너무 크다.
	- 그래서 Bit Field 오퍼레이터를 사용 : `uint8 bNetTemporary:1;`
	- 일반 `uint8`과의 구분을 위해 b접두사 사용
- Cpp 로직에서는 자유롭게 `bool` 사용

---

### 언리얼 문자 인코딩
#### UE 내부 문자열 표현
- `FStrings` : 내부적으로 `TArray<TCHAR>`을 사용해 문자열을 관리하는 클래스
- `TCHAR` : 언리얼 표준 문자 타입
	- Windows 기준으로 `wchar_t`와 매핑되어 `UTF-16`으로 저장
	- 플랫폼에 따라 `UTF-8`로 매핑될 수도 있음
-  `UTF-16` 인코딩 : 윈도우 기준 2byte로 사이즈가 균일
- `TEXT()` 매크로 : 문자열 리터럴을 항상 `TCHAR`배열로 변환
	- `TEXT("unreal")` -> `const TCHAR[] = {'u', 'n', 'r', 'e', 'a', 'l', '\0'}`
	- c언어 스타일로 `\0`이 붙음
- `FString` : `TChar` 배열을 포함하는 헬퍼 클래스
	- 문자열 생성, 비교, 변환 등 다양한 기능 제공
	- 단순 포인터`TCHAR*`보다 안전하고 편리하게 문자열을 다룰 수 있음
#### UE에서 TEXT파일 로드 방식
- `UTF-16` 으로 파일을 로드한다.
	- `UnMisc.cpp` 에 구현된 `appLoadFileToString()` 함수로 처리
	- 위 함수는 파일에 포함된 유니코드 BOM을 인식하여 문자열을 로드
	- 만약, BOM이 없다면 플랫폼별 인코딩 규칙에 따라 해석
		- Windows라면 UTF-16
		- 다른 플랫폼은 UTF-8로 처리될 수 있음
#### UE에서 사용되는 TEXT 파일 추천 인코딩
- INI/INT 파일
	- 지역화(INI) 및 설정(INT) 파일은 `UTF-16` 인코딩을 권장
	- Windows환경에 안정적, 다국어 지원에 적합
- 소스 코드 내 문자열 처리
	- C++ 소스 코드 안에서 직접 문자열 하드코딩은 권장 X
	- 문자열은 별도의 INT/INI 파일로 분리하는걸 권장
		- 지역화 & 유지보수에 유리
- 소스 코드에서 한글 사용 시 주의점
	- 소스에 꼭 한글을 사용하겠다면, `UTF-8` 방식 저장 (권장x)

---

### 실습
#### 1. TCHAR & TEXT() 매크로
- `TCHAR` 배열은 C 스타일 문자열 포인터 `const TCHAR*` : `%s` 를 충족한다.
	- 내부적으로 `\0`로 끝남 
- 즉, `*`포인터 없이 `TCHAR[]` -> `TCHAR*`로 decay되므로 바로 전달 가능하다.
---

MyGameInstance.h
```cpp
UCLASS()
class UNREALSTRING_API UMyGameInstance : public UGameInstance
{
	GENERATED_BODY()
public:
	virtual void Init() override;

private:
};
```
MyGameInstance.cpp
```cpp
#include "MyGameInstance.h"

void UMyGameInstance::Init()
{
	Super::Init();

	TCHAR LogCharArray[] = TEXT("Hello Unreal");
	UE_LOG(LogTemp, Log, TEXT("%s"), LogCharArray);
}
```
Output Log
```bash
LogTemp: Hello Unreal
```

#### 2. FString 클래스
- [FString](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/fstring-in-unreal-engine?application_version=5.7) : 언리얼 문자열 클래스
	- 내부적으로 `TArray<TCHAR>`를 관리한다.
- `FString`자체를 `%s`에 넘길 수 없다. `%s`는 객체가 아니라 포인터`*`를 요구하므로
- `FString`은 `operator*`를 오버로드해서 내부 버퍼의 `const TCHAR*`를 반환하도록 되어있다.
---
MyGameInstance.cpp
```cpp
#include "MyGameInstance.h"

void UMyGameInstance::Init()
{
	Super::Init();

	TCHAR LogCharArray[] = TEXT("Hello Unreal");
	UE_LOG(LogTemp, Log, TEXT("%s"), LogCharArray);

	FString LogCharString = LogCharArray;
	UE_LOG(LogTemp, Log, TEXT("%s"), *LogCharString); // 포인터 필요
}
```
Output Log
```bash
LogTemp: Hello Unreal
```


---
### FString
![[Pasted image 20260201225015.png]]


### FName
- [FName](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/fname-in-unreal-engine?application_version=5.7) : 에셋 관리를 위해 사용되는 문자열 체계 (해시)
	- 대소문자 구분 X
	- 한선 선언되면 변경 X
	- 가볍고 빠름
	- 문자표현용 X, 에셋 키를 지정하는 용도. 빌드시 해시값으로 변환
- [FText](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/ftext-in-unreal-engine) : 다국어 지원을 위한 문자열 관리 체계
	- 일종의 키로 작용함
	- 별도의 문자열 테이블 정보가 추가로 요구됨
	- 게임 빌드 시 자동으로 국가별 언어로 변환
#### 구조 
- 사진 첨부 필

---

### 정리
1. 언리얼이 C++ 타입 Int를 사용하지 않는 이유
2. 다양한 캐릭터 인코딩 시스템 이해
3. 언리얼의 문자열 처리
4. FString의 구조와 사용 방법
5. FName의 구조와 사용 방법

## 4. 언리얼 클래스 문법과 필수 매크로

> 강의 외적인 의문을 정리한 번외 파트입니다.         

```cpp
UCLASS()
class UNREALSTRING_API UMyGameInstance : public UGameInstance
{
    GENERATED_BODY()
public:
    virtual void Init() override;
};
```
위와 같은 언리얼 C++을 처음 접하면 기존 C++과 다른 클래스 문법이 몇가지 보인다. 
- UCLASS()
- UNREALSTRING_API
- GENERATED_BODY()
---
### 1. 기존 C++ 클래스 문법
C++에서 클래스는 아래와 같이 선언한다.
```cpp
class 클래스명 : 접근제한자 부모클래스명
{
    // 멤버 변수와 함수
};
```
예시 
```cpp
class MyClass : public BaseClass
{
    void Hello();
};
```
---
### 2. UCLASS() 매크로
#### 2-1. UCLASS() 의미
```cpp
UCLASS()
```
- 언리얼 엔진은 자체 오브젝트/리플렉션 시스템을 보유
- `UCLASS()` 매크로는 해당 클래스가 리플렉션 시스템에 등록된다는 표시
	- 블루프린트에서 사용 가능
	- 직렬화(Serialization), 네트워킹, GC 등 엔진 기능과 연동
		- UHT가 생성하는 코드와 연결

#### 2-2. generated.h와 UHT
`UCLASS()` 자체는 모든 기능을 담지 않고, UHT가 생성한 코드와 연결하는 hook 역할을 한다.
- `#include "MyGameInstance.generated.h"` 는 UHT가 빌드 과정에서 자동 생성한 헤더
- `UCLASS()` 매크로는 내부적으로 `BODY_MACRO_COMBINE(...)` 같은 토큰을 생성
	- 실제 구현은 `generated.h` 안에서 확장

#### 2-3. UCLASS() 매크로 확장 과정

`UCLASS()`를 추적해보면 아래와 같이 define 되어있는데
```cpp
#define UCLASS(...) BODY_MACRO_COMBINE(CURRENT_FILE_ID,_,__LINE__,_PROLOG)
```
여기서 `CURRENT_FILE_ID` + `__LINE__`  등이 합쳐져서 고유한 매크로 이름이 생성

```cpp
#define BODY_MACRO_COMBINE_INNER(A,B,C,D) A##B##C##D
#define BODY_MACRO_COMBINE(A,B,C,D) BODY_MACRO_COMBINE_INNER(A,B,C,D)
```
- 예를 들어, `MyGameInstance.generated.h` 안에서는 다음과 같이 확장된다.

```cpp
#define FID_UnrealString_Source_UnrealString_MyGameInstance_h_16_INCLASS_NO_PURE_DECLS \
private: \
	static void StaticRegisterNativesUMyGameInstance(); \
	friend struct ::Z_Construct_UClass_UMyGameInstance_Statics; \
	static UClass* GetPrivateStaticClass(); \
	friend UNREALSTRING_API UClass* ::Z_Construct_UClass_UMyGameInstance_NoRegister(); \
public: \
	DECLARE_CLASS2(UMyGameInstance, UGameInstance, COMPILED_IN_FLAGS(0 | CLASS_Transient), CASTCLASS_None, TEXT("/Script/UnrealString"), Z_Construct_UClass_UMyGameInstance_NoRegister) \
	DECLARE_SERIALIZER(UMyGameInstance)
```
`FID_UnrealString_Source_UnrealString_MyGameInstance_h_16_INCLASS_NO_PURE_DECLS`와 같이 combine 되어 있고, 이는 다시 헤더 내부에서 define되고 있다.
#### 2-4. 라인 번호 변화에 따른 FID 매크로 이름 변화
`_h_16_`의 숫자는 클래스 선언이 위치한 소스 파일의 라인 번호를 뜻한다.
```cpp
#define FID_UnrealString_Source_UnrealString_MyGameInstance_h_16_INCLASS_NO_PURE_DECLS
```
만약 클래스 선언 위에 엔터를 하나 더 쳐서 줄이 바뀌면, `__LINE__`값이 증가하여 다음과 같이 바뀐다.
```cpp
#define FID_UnrealString_Source_UnrealString_MyGameInstance_h_17_INCLASS_NO_PURE_DECLS
```

---

### 3. UNREALSTRING_API 매크로
`UNREALSTRING_API`같은 매크로는 모듈 간 심볼 `export` `import`를 처리하기 위한 장치이다.
```cpp
class UNREALSTRING_API UMyGameInstance : public UGameInstance
```
위 코드에 `UNREALSTRING_API`를 VS에서 추적해보면 아래와 같이 잡힌다.
```cpp
// Windows (MSVC)
#define UNREALSTRING_API DLLEXPORT
// ->
#define DLLEXPORT __declspec(dllexport)
```
- 언리얼 프로젝트는 여러 모듈로 나뉘어 있고, 각 모듈은 `DLL`로 빌드된다.
- 다른 모듈에서 정의한 클래스를 사용하려면 `export` `import` 가 필요하다.
- 언리얼은 멀티 플랫폼을 지원하므로,  `XXXXX_API` 매크로를 두고 환경에 맞게 아래와 같이 치환한다.
	- MSVC :  `__declspec(dllexport)` / `__declspec(dllimport)`
	- GCC/Clang : `__attribute__((visibility("default")))` 
---
### 4. GENERATED_BODY() 매크로
```cpp
UCLASS()
class UNREALSTRING_API UMyGameInstance : public UGameInstance
{
    GENERATED_BODY()
};
```
- `GENERATED_BODY()`는 엔진이 자동으로 필요한 내부 코드를 삽입하게 해주는 매크로
	- 리플렉션, 직렬화, 블루프린트 지원 등..
- 클래스마다 고유한 함수/메타데이터를 생성하는 코드가 들어간다.
	- `StaticRegisterNativesUMyGameInstance()`
	- `DECLARE_CLASS(...)`
	- `DECLARE_SERIALIZER(...)`
#### 리플렉션
리플렉션(Reflection)은 프로그램이 자기 자신을 메타 데이터로 인식하고 다룰 수 있는 기능
- 언리얼에서는 리플렉션을 통해 다음이 가능하다.
	- 블루프린트 노출
	- 직렬화(저장/로드)
	- 에디터에서 프로퍼티 수정
	- 네트워킹/레플리케이션
---



### 5. 결론
언리얼 클래스 선언부는 아래와 같이 이해하면 된다
```cpp
UCLASS()
class [모듈 매크로] [클래스명] : [접근제한자] [상속클래스명]
{
    GENERATED_BODY()
}
```

정리하면
- `UCLASS()` : 언리얼 리플렉션 시스템 등록용 매크로
- `XXXXX_API` : 모듈 간 심볼 export/import 처리용 매크로 (멀티 플랫폼 호환성)
- `GENERATED_BODY()` : 엔진이 자동으로 필요한 내부 코드를 삽입하는 매크로

## 5. UObject DOCS

> 이미 번외에서 다룬 내용이 많아 간략하게 넘어갑니다.

### 강의 목표
- 언리얼 오브젝트의 필요성
- 언리얼 오브젝트 선언 & 엔진 내부 컴파일 과정
---
### 언리얼 오브젝트
#### 게임 프로그래밍의 특수성
- 사용자 : 쾌적한 경험을 위해 최대 성능을 뽑아내야 함
- 개발자 : 게임의 규모가 커질수록 개발 안정성이 중요함
#### 모덴 객체 지향 설계 원칙
현재 시점에서 모던하다는 뜻은 아님. 추후 강의에서 더 자세히 다룰 예정
- SOLID 원칙
- 후발 언어에서 보완한 새로운 기능
	- 인터페이스 (Interface) : 객체 설계의 틀을 제공하는 추상 클래스
	- 리플렉션 (Reflection) : 런타임에서 객체의 구조를 파악하고 객체에 메타데이터 부여
	- 델리게이트 (Delegate) : 프로그램에서 발생한 이벤트를 다수의 객체에 효과적으로 전달하는데 활용

#### 언리얼 엔진은?
기존 C++ 언어를 확장해 모던 객체 지향 설계를 가능하도록 만듬
- 일반 C++ 오브젝트는 : F
	- 저수준의 빠른 처리
- 언리얼 오브젝트는 : U
	-  콘텐츠 제작 관련 복잡한 설계 구현

---
#### 언리얼 오브젝트 문서

[언리얼 오브젝트](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/objects-in-unreal-engine?application_version=5.7)

- 언리얼에는 게임 오브젝트 처리용 탄탄한 시스템이 있다.
- 언리얼에서 오브젝트의 베이스 클래스는 UObject
- UCLASS 매크로를 사용하여 태그를 해주면 UObject 처리 시스템에서 인식

##### UCLASS 매크로
- CDO -> 다음 강의에서 더 자세히 다룰 예정
- UClass에는 클래스를 정의하는 프로퍼티와 함수 세트가 들어있다.


UObject에 제공되는 함수성
- 여러가지 매크로로 제공
##### 언리얼 헤더 툴
UHT (Unreal Header Tool)
- 컴파일 과정에서 언리얼 오브젝트를 처리하기 위한 특수한 과정들이 들어감
헤더 파일 포맷
- 언리얼이 가지는 독특한... 

##### 오브젝트 업데이트 및 소멸
- 현재 단계에서는 자세히 X

---
#### 언리얼 오브젝트가 가지는 특징
추후 강의에서 예제를 통해 살펴볼 예정
- 클래스 기본 객체 (CDO)
- 리플렉션
- 인터페이스
- 향상된 열거형
- 델리게이트
- GC
- 향상된 구조체 (Struct)
- 직렬화 (Serialization)
---
### 실습
> 번외편에서 이미 다룬 분석 내용이므로, 간략하게 요약합니다.
- UHT : 언리얼 헤더 툴이 실행됨
- 매크로들을 참조해서 언리얼 오브젝트에 관련된 generated.h 파일 같은걸 UHT이 자동으로 생성해줌
- 그걸 포함해서 완벽한 프로그램이 되는것

---

### 정리
- 게임이 대형화되면서 성능/유지보수 두가지가 모두 중요해짐
- 언리얼 엔진은 C++을 확장한 U오브젝트라는 객체 구조를 고안
- 지정된 매크로를 사용해 빌드를 수행하면, 추가 코드가 자동으로 만들어지는 구조
- 언리얼 오브젝트를 사용해 대규모 게임 제작을 안정적으로 설계 및 구현 가능

## 6. UObject Reflection 1

> 문서 내용 정리 -> 강의 요약 -> 실습 & 분석 -> 번외 순으로 정리되어 있습니다.   
> 복습할때는 실습&분석 파트를 읽는걸 권장

### 강의 목표
- 언리얼 오브젝트의 특징과 리플렉션 시스템의 설명
- 언리얼 오브젝트의 처리 방식의 이해
---
### (문서) Unreal Property System
[링크](https://www.unrealengine.com/ko/blog/unreal-property-system-reflection)
Reflection은 반사를 의미하는 그래픽 용어와 혼동되어 Unreal Property System이라고도 부른다.
- `Reflection`은 프로그램이 실행시간에 자기 자신을 조사하는 기능
	- but) C++은 지원하지 않아, 언리얼 자체적으로 구축되어 있음

```cpp
include "FileName.generated.h"
```

- UENUM(), UCLASS(), USTRUCT(), UFUNCTION(), UPROPERTY() 등의 매크로를 추가하면 언리얼 헤더 툴이 적절한 코드들을 자동으로 Intermediate 폴더 내부에 생성

- 모든 멤버 변수가 반드시 `UPROPERTY()` 로 설정될 필요는 없음
- 리플렉션된 프로퍼티가 아닌 것들은 UE시스템에서 관리를 받지 않음
	- GC가 레퍼런스를 확인 못함 (위험)
	- `UPROPERTY()` 붙이면 아넌
- UHT는 실제 C++ 파서가 아님 (한계)
	- 너무 족잡한 유형은 UHT이 읽어드리지 못함
---
- 프로퍼티 시스템의 계층 구조
	- 추후 강의에서 자세히 다룸
```
UField
	UStruct - 기본적인 종합 구조체
		UClass (C++ class) - 자손으로 함수나 프로퍼티 포함 가능
		UScriptStruct (C++ struct) - 자손은 프로퍼티로만 제한
		UFunction (C++ function)   - 자손은 프로퍼티로만 제한
	UEnum (C++ enumeration)
	UProperty (C++ member variable or function parameter)
		(Many subclasses for different types)
```

이렇게 구축된 UnrealObject 클래스는 Static 클래스 함수나 Get 클래스 함수로 접근 가능
- 이 함수를 호출하면 이러한 Reflection, UHT이 분석해서 만들어 놓은 Reflection 정보들을 보관한 특정 객체에 접근 가능

```cpp
for (TFieldIterator<UProperty> PropIt(GetClass()); PropIt; ++PropIt)
{
	UProperty* Property = *PropIt;
	// Do something with the property
}
```
`UProperty`라는 UnrealObject를 사용해서 순회하면, UnrealObject의 속성들을 우리가 조회하면서 거기에 대한 값이나 정보를 빼올 수 있다.
- 다음 강의 실습 예제로 확인
---
### (이론 강의) 
#### 언리얼 오브젝트의 구성
- 언리얼 오브젝트에는 특별한 프로퍼티와 함수 지정 가능
	- UPROPERTY : 클래스 멤버 변수
	- UFUNCTION : 클래스 멤버 함수
- 모든 언리얼 오브젝트는 클래스 정보와 함께 함
  - 모든 프로퍼티 & 함수 정보를 언제든 조회 가능
    - 컴파일 타임 : `UMyGameInstance::StaticClass();`
    - 런타임 : `GetClass();`
- 이런 기능을 제공하는 언리얼 오브젝트는 NewObject API를 사용해 생성해야 함.
![alt text](image.png)

[언리얼 오브젝트 처리](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/unreal-object-handling-in-unreal-engine?application_version=5.7)
#### Class Default Object; CDO
- 언리얼 클래스 정보에는 클래스 기본 오브젝트 `CDO`가 포함됨
- `CDO`는 언리얼 객체가 가진 기본 값을 보관하는 템플릿 객체
- 가정\) 한 클래스로부터 다수의 물체를 생성해 게임 콘텐츠에 배치하는 상황
  - 일관성 있게 기본 값을 조정하는데 유영하게 사용
- 클래스 정보`UClass` -> `GetDefaultObject()` = `CDO` 추출 가능
- `UClass`, `CDO`는 엔진 초기화 과정에서 생성
  - 직접 디버그 걸어서 확인 가능 (엔진 로드 75%쯤에서 브레이크 걸림)
![alt text](image-1.png)

UClass()와 CDO가 어떻게 동작하는지 실습을 통해 알아보자


### 0. 실습용 코드 구조
- 헤더 구조는 그대로 가져가고, cpp는 실습에 맞춰 수정
MyGameInstance.h
```cpp
#pragma once

#include "CoreMinimal.h"
#include "Engine/GameInstance.h"
#include "MyGameInstance.generated.h"

/**
 * 
 */
UCLASS()
class OBJECTREFLECTION_API UMyGameInstance : public UGameInstance
{
	GENERATED_BODY()
public:
	UMyGameInstance(); // 생성자

	virtual void Init() override;

private:
	UPROPERTY() // 이래야 UE가 관리해줌(GC, 직렬화, 리플렉션 등)
	FString SchoolName;
};
```

MyGameInstance.cpp
```cpp
#include "MyGameInstance.h"

UMyGameInstance::UMyGameInstance()
{
	SchoolName = TEXT("기본 학교"); // 이 기본값은 CDO 템플릿 객체에 저장
}

void UMyGameInstance::Init()
{
	Super::Init();

	UE_LOG(LogTemp, Log, TEXT("===================="));
	UClass* ClassRuntime = GetClass();
	UClass* ClassCompile = UMyGameInstance::StaticClass();
	UE_LOG(LogTemp, Log, TEXT("학교를 담당하는 클래스 이름 : %s"), *ClassRuntime->GetName());

	SchoolName = TEXT("임의의 학교");
	UE_LOG(LogTemp, Log, TEXT("학교 이름 : %s"), *SchoolName);
	UE_LOG(LogTemp, Log, TEXT("학교 이름 기본값 : %s"), *GetClass()->GetDefaultObject<UMyGameInstance>()->SchoolName);

	UE_LOG(LogTemp, Log, TEXT("===================="));
}
```

---


### 1. 검증 코드 (Assertion 함수)

MyGameInstance.cpp
```cpp
#include "MyGameInstance.h"
UMyGameInstance::UMyGameInstance()
{
}

void UMyGameInstance::Init()
{
	Super::Init();

	UE_LOG(LogTemp, Log, TEXT("===================="));
	UClass* ClassRuntime = GetClass();
	UClass* ClassCompile = UMyGameInstance::StaticClass();
	check(ClassRuntime == ClassCompile);

	UE_LOG(LogTemp, Log, TEXT("학교를 담당하는 클래스 이름 : %s"), *ClassRuntime->GetName());

	UE_LOG(LogTemp, Log, TEXT("===================="));
}
```

로그
```bash
LogTemp: ====================
LogTemp: 학교를 담당하는 클래스 이름 : MyGameInstance
LogTemp: ====================
```
- 정상적으로 `check()` Assertion 함수를 통과하고, 로그에 MyGameInstance가 찍히는걸 볼 수 있다.

#### 1-1. check()
MyGameInstance.cpp
```cpp
check(ClassRuntime != ClassCompile);
```
- 이번에는, check를 부정이 뜨도록 바꿔보자.

Unreal Crash Reporter
```bash
LoginId:ec4d00644b8bfc8993dcb989a922f693
EpicAccountId:4d1d3208fcc147eba2964ad944fd2b63

Assertion failed: ClassRuntime != ClassCompile [File:F:\UE5\UE5Part1\ObjectReflection\Source\ObjectReflection\MyGameInstance.cpp] [Line: 17] 
```
- 컴파일 후, 언리얼을 실행해보면, 위와 같이 Crash Reporter가 뜨며 에디터가 다운된다.
	- `Assertion failed: ClassRuntime != ClassCompile`에서 Assertion 실패
#### 1-2. ensure()
MyGameInstance.cpp
```cpp
ensure(ClassRuntime != ClassCompile);
```

Output Log
![[Pasted image 20260204093829.png]]
- 실행하면, 에디터는 돌아가나 로그에 빨간 에러가 잡힌다.

#### 1-3. ensureMsgf()
MyGameInstance.cpp
```cpp
ensureMsgf(ClassRuntime != ClassCompile, TEXT("에러 발생 !!!"));
```
Output Log
![[Pasted image 20260204094409.png]]
- 로그에, 우리가 입력한 TEXT도 함께 잡힌다.

#### 정리
- `check()`와 같은 함수를 계속 넣어주며 검증하기
	- 실제 게임으로 빌드할때는 모두 사라지니 안심하고 사용하자

---

### 2. Class Default Object; CDO
#### 정의
- UE엔진은 모든 `UClass`타입에 대해 기본 객체 (Default Object)를 하나 자동으로 생성. 
	- 이 기본 객체를 `Class Default Object; CDO`라고 부른다.
#### 역할
- 해당 클래스의 기본값(Default Propery Values)을 저장하는 템플릿 역할
- 새 인스터스를 만들 때, 이 CDO에 저장된 값들을 복사해서 초기화
- 블루프린트 에디터에서 Default Values 창에 보이는 값들이 사실상 CDO에 들어있는 값

#### 특징
- 엔진이 자동으로 생성
	- 개발자가 `new`로 만드는 게 아님.
- `StaticClass()->GetDefaultObject()`로 접근 가능

#### 실습
##### 2-1. CDO를 덮어주는 값 출력
MyGameInstance.cpp
```cpp
#include "MyGameInstance.h"

UMyGameInstance::UMyGameInstance()
{
	SchoolName = TEXT("기본 학교"); // 이 기본값은 CDO 템플릿 객체에 저장
}

void UMyGameInstance::Init()
{
	Super::Init();

	UE_LOG(LogTemp, Log, TEXT("===================="));
	UClass* ClassRuntime = GetClass();
	UClass* ClassCompile = UMyGameInstance::StaticClass();
	UE_LOG(LogTemp, Log, TEXT("학교를 담당하는 클래스 이름 : %s"), *ClassRuntime->GetName());

	SchoolName = TEXT("임의의 학교"); // 현재 인스턴스의 멤버 변수를 덮는다. (CDO로 설정된 초기값이 덮어짐)
	UE_LOG(LogTemp, Log, TEXT("학교 이름 : %s"), *SchoolName);

	UE_LOG(LogTemp, Log, TEXT("===================="));
}
```
- 위와 같이 SchoolName = TEXT()로 CDO에 저장된 값을 덮어씌우면, 정상적으로 변경된다.
```bash
LogTemp: ====================
LogTemp: 학교를 담당하는 클래스 이름 : MyGameInstance
LogTemp: 학교 이름 : 임의의 학교
LogTemp: ====================
```


##### 2-2. CDO 기본값 출력
MyGameInstance.cpp
```cpp
SchoolName = TEXT("임의의 학교");
UE_LOG(LogTemp, Log, TEXT("학교 이름 : %s"), *SchoolName);
UE_LOG(LogTemp, Log, TEXT("학교 이름 기본값 : %s"), *GetClass()->GetDefaultObject<UMyGameInstance>()->SchoolName);
```
- 이번에는, `*GetClass()->GetDefaultObject<UMyGameInstance>()->SchoolName`로 CDO 기본값을 출력해보자

```bash
LogTemp: ====================
LogTemp: 학교를 담당하는 클래스 이름 : MyGameInstance
LogTemp: 학교 이름 : 임의의 학교
LogTemp: 학교 이름 기본값 : 
LogTemp: ====================
```
- 위와 같이 기본값이 안나오는데...
- Class Default Object를 고쳐주는 생성자 코드를 변경하는 경우에도 헤더 파일을 고치는 것과 똑같이 에디터를 꺼줘야한다.
	- 헤더 파일의 리플렉션 정보에 구조를 변경
	- 생성자 코드에서 CDO의 기본값을 변경
```bash
LogTemp: ====================
LogTemp: 학교를 담당하는 클래스 이름 : MyGameInstance
LogTemp: 학교 이름 : 임의의 학교
LogTemp: 학교 이름 기본값 : 기본 학교
LogTemp: ====================
```
- 에디터를 다시 실행하면 정상적으로 로그에 찍히는걸 볼 수 있다.
---


### 3. 정리
#### UObject <-> UClass 매칭
- 모든 `UObject`기반 클래스는 자신을 설명하는 `UClass`객체를 하나 가진다.
- `StaticClass()`로 해당 클래스의 `UClass`객체에 접근이 가능하다.
- `UClass()`aozmfhsms UHT가 해당 클래스를 리플렉션 시스테멩 등록하도록 표시한다.

#### UClass의 역할
- `UClass`는 다음 2가지의 요소를 관리한다.
##### 1. 클래스 메타데이터
- 클래스 이름, 함수 목록, 프로퍼티 목록 등
	- 클래스 자체의 정보
##### 2. CDO (Class Default Object)
- 기본값을 담은 템플릿 객체
	- 인스턴스 생성 시 초기화 기준으로 사용
	- `UClass`는 CDO의 포인터를 가지고 있어 런타임에 접근 가능

#### 생성 및 반영
- 클래스 정보와 CDO는 엔진 초기화 과정에서 자동으로 생성되므로 안전하게 사용 가능
- 헤더 변경 or 생정자에서 CDO 기본값 수정시 -> 에디터 종료 후 다시 컴파일해야 정상 반영

---
---
---

### 4. 번외
#### UPROPERTY()
##### 매크로 분석
```cpp
// These macros wrap metadata parsed by the Unreal Header Tool, and are otherwise
// ignored when code containing them is compiled by the C++ compiler
#define UPROPERTY(...)
#define UFUNCTION(...)
#define USTRUCT(...)
#define UMETA(...)
#define UPARAM(...)
#define UENUM(...)
#define UDELEGATE(...)
#define RIGVM_METHOD(...)
#define VMODULE(...)
```
- 주석 부분
	- 이 매크로들은 Unreal Header Tool (UHT)가 파싱하는 메타데이터를 감싸는 역할을 한다.
	- C++ 컴파일러가 코드를 컴파일할 때는 무시된다.

즉, `UPROPERTY()`는 C++ 컴파일러 입장에서는 아무 의미 없는 빈 매크로이고, UHT가 소스 코드를 읽을 때만 의미를 가진다.
- 매크로 정의 부분
	- \#define UPROPERTY(...)라는 이름의 매크로를 정의했는데, 인자를 받아도 아무 코드로 치환되지 않는다.
	- C++ 컴파일러가 볼 때는 그냥 '없음!' 으로 처리된다.

##### 정리
- `UPROPERTY()`는 C++ 컴파일러에는 무시되는 깡통 매크로
- 하지만, UHT (Unreal Header Tool)이 소스 코드를 파싱할 때는 중요한 메타데이터로 인식
	- GC
	- 직렬화 
	- 리플렉션
	- 블루프린트 등에 필요한 정보를 생성
- C++ 컴파일러는 위에서 생성된 `.generated.h`에 메타데이터 코드를 포함해서 컴파일
---

#### Assertion (어설션) 함수
##### 정의
- 프로그램이 실행될 때 특정 조건이 참인지 검사하는 함수
##### 목적
- 잘못된 상태가 발생했을 때 즉시 알려주어 디버깅을 쉽게하고, 치명적인 오류를 방지
##### 종류
- `assert()` 표준 C/C++
	- `<cassert`헤더에 정의됨
	- 조건이 거짓이면 프로그램을 **강제 종료**하고 오류 메시지를 출력
- Unreal Engine의 `check()` / `ensure()`
	- `check()` : 조건이 거짓이면 **즉시 크래시** 발생 (개발 중 치명적 오류 확인용)
	- `ensure()` : 조건이 거짓이면 경고 메시지 출력 후 계속 실행 (비치명적 오류 확인용)
##### 예시
```cpp
void UMyGameInstance::Init()
{
    Super::Init();

    // 반드시 SchoolName이 비어있지 않아야 한다고 가정
    check(!SchoolName.IsEmpty()); // 조건이 거짓이면 크래시 발생

    // 혹은 덜 치명적인 경우
    ensure(!SchoolName.IsEmpty()); // 조건이 거짓이면 경고만 띄우고 실행은 계속
}
```


---

## 7. UObject Reflection 2

### 강의 목표
- 리플렉션 시스템을 이용해 언리얼 오브젝트를 다루는 방법
	- 속성/함수 검색 및 호출/변경
	- 접근 지시자 우회

---
### 1. FProperty로 속성 접근/변경


MyGameInstance.cpp
```cpp
Super::Init();

// 언리얼 오브젝트 생성 - NewObject<T>()
UStudent* Student = NewObject<UStudent>(this);
UTeacher* Teacher = NewObject<UTeacher>(this);

FString CurrentTeacherName;
FString NewTeacherName(TEXT("새이름"));

FProperty* NameProp = UTeacher::StaticClass()->FindPropertyByName(TEXT("Name"));
if (NameProp)
{
	// 접근
	NameProp->GetValue_InContainer(Teacher, &CurrentTeacherName);
	UE_LOG(LogTemp, Log, TEXT("현재 선생님 이름 %s"), *CurrentTeacherName);
	
	// 변경
	NameProp->SetValue_InContainer(Teacher, &NewTeacherName);
	UE_LOG(LogTemp, Log, TEXT("현재 선생님 이름 %s"), *Teacher->GetName());
}
```

Person.h
```cpp
protected:
	UPROPERTY()
	FString Name; // 선생(학생) 이름
```

Output Log
```bash
LogTemp: 현재 선생님 이름 이선생
LogTemp: 현재 선생님 이름 새이름
```


- `FProperty`의 API를 이용해 프로퍼티의 접근 및 변경이 가능하다.
	- `GetValue_InContainer()`
	- `SetValue_InContainer()`
- 이때, Protected로 보호받고 있는 프로퍼티 값인 선생님 이름을 Reflection을 이용해 그대로 출력 가능


---

### 2. UFunction으로 함수 사용

MyGameInstance.cpp
```cpp
Student->DoLesson();
UFunction* DoLessonFunc = Teacher->GetClass()->FindFunctionByName(TEXT("DoLesson"));
if (DoLessonFunc)
{
	Teacher->ProcessEvent(DoLessonFunc, nullptr); // 인자가 없는 함수라 null 전달
}
```
Output Log
```bash
LogTemp: 새이름님이 수업에 참여합니다. // Person.cpp
LogTemp: 3년차 선생님 새이름님이 수업을 강의합니다. // Teacher.cpp
```

- `UFunction`의 API를 이용해 함수 사용이 가능하다.










---
### 정리
- Reflection System 활용
	- 언리얼 오브젝트의 특정 속성과 함수를 이름으로 검색 가능
	- 접근 지시자와 무관하게 값을 설정
	- 언리얼 오브젝트의 함수 호출
- 언리얼 엔진의 프레임워크는 리플렉션을 활용해서 구축되어 있으므로, 이해가 필요
- (주의) 컴파일러의 타입 체크 지원을 받지 못하므로, 런타임때 검증 로직을 직접 작성해야 함

---

### 번외
#### 타입 안정성 개선 : CastField\<T\>()
##### 문제
- `FindPropertyByName`은 단순히 메모리 오프셋 정보만 가져온다.
- 타입 일치 여부를 보장하지 않아, 메모리 오염(Memory Corruption) 위험이 존재

##### 개선
- `CastField<T>`를 사용해 런타임 타입 검사(RTTI)를 수행

```cpp
FProperty* NameProp = UTeacher::StaticClass()->FindPropertyByName(TEXT("Name"));
if (NameProp)
{
	// FStrProperty인지 확인 (int, float 등 다른 타입일 경우 크래시 방지를 위해서)
	FStrProperty* StrProp = CastField<FStrProperty>(NameProp);
	if (StrProp)
	{
		StrProp->SetValue_InContainer(Teacher, &NewTeacherName);
	}
}
```

---

#### 상속시 주의점 : generated.h
```cpp
#include "Student.generated.h"
#include "Person.h" // generated.h 아래에 있으면 빌드 오류 발생
```
- 언리얼에서 다른 헤더를 상속 받을때 항상 `generated.h`파일이 가장 밑에 include 되도록 주의하자.
- UHT가 `Student.h`와 같은 C++ 헤더를 파싱하여, 리플렉션 정보가 담긴 `.generated.h`를 만들기 때문에, 당연히 이 파일이 마지막에 있어야 `GENERATED_BODY` 매크로가 정상 작동한다.

---

#### GetValue_InContainer vs C++ 직접 접근
##### 문제
- 리플렉션은 유연하지만 느리다. 매 프레임 호출되는 `Tick`같은 곳에서는 지양해야한다.
	- `FindPropertyByName`검색은 당연히 직접 접근하는  `Teacher->SetName()`보다 느리다.
##### 써야 한다면 캐싱해서 쓰자
- `BeginPlay`에서 `FindPropertyByName`으로 `FProperty*`를 찾아 변수에 저장(캐싱)해두고
- `Tick`에서는 저장된 포인터로 `SetValue_InContainer`만 수행

---
---
---
### 실습 코드 구조
- Student와 Teacher는 Person을 상속받음

MyGameInstance.h
```cpp
#pragma once
#include "CoreMinimal.h"
#include "Engine/GameInstance.h"
#include "MyGameInstance.generated.h"
UCLASS()
class OBJECTREFLECTION_API UMyGameInstance : public UGameInstance
{
	GENERATED_BODY()
public:
	UMyGameInstance(); // 생성자

	virtual void Init() override;

private:
	UPROPERTY() // 이래야 UE가 관리해줌(GC, 직렬화, 리플렉션 등)
	FString SchoolName;
};
```

MyGameInstance.cpp
```cpp
#include "MyGameInstance.h" // 현재 언리얼 오브젝트 헤더가 가장 위에 있어야 함 (UHT 규칙)
#include "Student.h"
#include "Teacher.h"

UMyGameInstance::UMyGameInstance()
{
	SchoolName = TEXT("기본 학교"); // 이 기본값은 CDO 템플릿 객체에 저장
}

void UMyGameInstance::Init()
{
	Super::Init();

	// 언리얼 오브젝트 생성 - NewObject<T>()
	UStudent* Student = NewObject<UStudent>();
	UTeacher* Teacher = NewObject<UTeacher>();

	Student->SetName(TEXT("학생1"));
	UE_LOG(LogTemp, Log, TEXT("새로운 학생 이름 %s"), *Student->GetName());

	// reflection을 이용해 속성 접근/변경
	FString CurrentTeacherName;
	FString NewTeacherName(TEXT("새이름"));
	FProperty* NameProp = UTeacher::StaticClass()->FindPropertyByName(TEXT("Name"));
	if (NameProp)
	{
		NameProp->GetValue_InContainer(Teacher, &CurrentTeacherName);
		UE_LOG(LogTemp, Log, TEXT("현재 선생님 이름 %s"), *CurrentTeacherName);

		// FProperty API는 주소(void*)를 요구하며, 대상 객체 메모리에 값을 복사한다.
		// 단, FString은 내부적으로 버퍼 공유 + 참조 카운트 증가 방식이라 
		// 실제 문자열 데이터는 즉시 복제되지 않는다 (Copy-On-Write 발생 X → O(1), 발생 시 → O(n))
		NameProp->SetValue_InContainer(Teacher, &NewTeacherName);
		UE_LOG(LogTemp, Log, TEXT("현재 선생님 이름 %s"), *Teacher->GetName());
	}

	UE_LOG(LogTemp, Log, TEXT("===================="));

	// reflection을 이용해 함수 사용
	Student->DoLesson();

	UFunction* DoLessonFunc = Teacher->GetClass()->FindFunctionByName(TEXT("DoLesson"));
	if (DoLessonFunc)
	{
		Teacher->ProcessEvent(DoLessonFunc, nullptr); // 인자가 없는 함수라 null 전달
	}
}
```

Person.h
```cpp
#pragma once
#include "CoreMinimal.h"
#include "UObject/Object.h"
#include "Person.generated.h"
UCLASS()
class OBJECTREFLECTION_API UPerson : public UObject
{
	GENERATED_BODY()
public:
	UPerson();

	UFUNCTION()
	virtual void DoLesson();

	const FString& GetName() const;
	void SetName(const FString& InName);

protected:
	UPROPERTY()
	FString Name;

	UPROPERTY()
	int32 Year;

private:
};
```
