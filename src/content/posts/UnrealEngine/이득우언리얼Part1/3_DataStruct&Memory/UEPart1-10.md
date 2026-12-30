---
title: 'UE5 Data 정리'
published: 2026-02-09
description: '언리얼 자료구조, 메모리 관리 및 데이터 저장·에셋 시스템 정리'
image: '' 
tags: [Unreal Engine, C++, Data Structures, GC, Build System, Module, Plugin]
category: 'Unreal Engine'
draft: false 
lang: 'ko'
---

> "이득우의 언리얼 프로그래밍 Part1 - 언리얼 C++의 이해" 학습 내용을 정리한 강의 노트입니다.   
> 옵시디언에 정리한 마크다운 문서라 블로그 마크다운 양식에 일부 맞지 않을 수 있습니다.

## 1. TArray & TSet

### 강의 목표
- 언리얼 대표 컨테이너 라이브러리 `TArray`, `TSet`의 내부 구조 이해
- 각 컨테이너의 장단점 파악, 알맞게 활용하는 방법 학습
    

### 언리얼 C++ 주요 컨테이너 라이브러리

`Set`과 `Map`은 C++ STL과 내부 구현 방식이 다르다.

|**STL**|**UCL**|**특징**|
|---|---|---|
|vector|TArray|순차적, 가장 빠름|
|set|TSet|중복 허용 X, 빠른 검색|
|map|TMap|키-값 쌍, 빠른 검색|

### TArray

[공식 문서: TArray](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/array-containers-in-unreal-engine?application_version=5.1)

가변 배열(Dynamic Array) 자료 구조이다.

- STL의 vector와 동작 원리가 유사하다.
- 게임 제작에서 가장 효율적인 컨테이너이다.
    - 데이터가 메모리에 연속적으로 위치해 캐시 지역성(Locality) 효율이 매우 높다.
    - 임의 데이터 접근(Random Access)이 빠르다. O(1)
    - 요소 순회 속도가 가장 빠르다. O(N)
- 맨 끝에 데이터를 추가하는 것은 가볍다. (Amortized Constant)
- 단점
    - 중간 요소의 추가/삭제는 뒤의 요소들을 이동시켜야 하므로 비용이 크다. O(N)
    - 데이터가 많아질수록 검색 작업이 느려진다. O(N) (이 경우 TSet 고려)
        

![alt text](image.png)

#### Add vs Emplace

- `Add`
    - 외부에서 객체를 생성 후, 컨테이너 내부로 복사(Copy) 혹은 이동(Move)한다.
        
- `Emplace`
    - 컨테이너 내부에서 직접 생성자를 호출하여 객체를 만든다.
    - 임시 객체 생성 및 복사/이동 비용을 절약할 수 있다.

> int와 같은 원시 타입(Primitive Type)은 차이가 없으나, 덩치가 큰 구조체나 클래스는 `Emplace` 사용을 권장한다. 효율성 측면에서 `Emplace`는 항상 `Add`보다 같거나 좋다.

#### 정렬 (Sorting)

- `Sort`: 일반적인 퀵 정렬 기반 (불안정 정렬)
- `HeapSort`: 힙 정렬
- `StableSort`: 병합 정렬(Merge Sort) 기반. 요소의 상대적 순서가 유지된다.
    

#### 주요 쿼리 및 기능

- `Num`: 요소 개수 반환
- `GetData`: 데이터의 원시 포인터 반환 (C 스타일 배열처럼 사용 가능)
- `operator[]`: 인덱스 접근 (유효성 검사 없음, 빠름)
- `IsValidIndex`: 특정 인덱스의 유효성 검사
- `Top`, `Last`: 마지막 요소 반환
- `Find`, `FindLast`: 요소 검색 (O(N))
- `RemoveAt`: 특정 인덱스 제거 (O(N), 뒤의 요소를 당겨옴)
- `RemoveSwap`: 제거 후 맨 끝 요소를 해당 자리로 옮김 (O(1), 순서가 중요하지 않을 때 매우 효율적)
    

#### 디버깅 팁

언리얼은 기본적으로 최적화 레벨이 높아 디버깅 시 변수 값이 보이지 않을 수 있다.


```cpp
Int32Array += { 2, 4, 6, 8, 10 };
// 변수가 최적화되어 사용할 수 없습니다.
```

- 해결: 솔루션 구성을 `Development Editor (O2)` -> `DebugGame Editor(O0)`로 변경
    
- 최적화가 꺼지며(O0) 정상적으로 메모리 뷰 확인 가능
![alt text](image-1.png)
    


#### 메모리 직접 제어

`AddUninitialized`로 공간만 확보하고 `FMemory::Memcpy`로 고속 복사가 가능하다.
```cpp
TArray<int32> Int32ArrayCompare;
int32 CArray[] = { 1, 3, 5, 7, 9, 2, 4, 6, 8, 10 };

// 초기화 없이 메모리 공간만 확보 (생성자 호출 안 함)
Int32ArrayCompare.AddUninitialized(ArrayNum); 
FMemory::Memcpy(Int32ArrayCompare.GetData(), CArray, sizeof(int32) * ArrayNum);
```

#### 알고리즘 라이브러리

STL의 algorithm과 유사한 `Algo` 라이브러리를 제공한다.
```cpp
#include "Algo/Accumulate.h"

// 배열의 합계 계산
int32 SumByAlgo = Algo::Accumulate(Int32Array, 0); 
```

### TSet

[공식 문서: TSet](https://dev.epicgames.com/documentation/ko-kr/unreal-engine/set-containers-in-unreal-engine?application_version=5.1)

#### STL set vs UE TSet

- STL `std::set`
    - 이진 트리(Red-Black Tree) 구성
    - 정렬된 상태 유지
    - 메모리가 파편화되어 있을 수 있음
    - 순회 효율이 상대적으로 낮음
        
- UE `TSet`
    - 해시 테이블(Hash Table) 기반
    - **희소 배열(Sparse Array)** 형태로 데이터 저장
    - 데이터가 비어있는 공간(Hole; Slack)이 존재할 수 있음
    - 정렬되지 않음
    - 검색 속도가 빠름 O(1)
    - 메모리가 상대적으로 모여 있어 순회 효율이 좋음
        

![alt text](image-2.png)

#### 주요 특징

- 중복 없는 데이터 집합 구축에 사용
- 요소가 삭제되어도 메모리를 즉시 재할당하지 않고 `빈칸(Invalid)`으로 남겨둠
- 데이터 중간중간 비어있는 공간을 `Slack`이라 함
- `KeyFuncs`를 통해 해시 생성을 커스터마이징 가능 (이번 강의에서는 다루지 않음)
    

#### 실습: 삭제 후 재추가 동작 확인

TSet은 내부적으로 희소 배열을 사용하므로, 요소 삭제 시 해당 인덱스에 플래그를 세운다.

```cpp
TSet<int32> Int32Set;
// 1~10 추가
for (int32 ix = 1; ix <= 10; ++ix) Int32Set.Add(ix);

// 짝수 제거 (2, 4, 6, 8, 10) -> 해당 인덱스는 Invalid 상태가 됨
Int32Set.Remove(2);
// ... 
Int32Set.Remove(10);

// 다시 짝수 추가
Int32Set.Add(2);
// ... 
Int32Set.Add(10);
```

#### 메모리 뷰 확인

삭제된 공간(Invalid)을 재활용하여 값이 채워진다. 이때 순서는 보장되지 않으며, 빈 공간의 뒤쪽부터 채워지는 경향이 있다.   

아래 표를 보면 인덱스`[9]`에 값으로 **2**부터 채워진걸 볼 수 있다.

| 이름   | 값     | 형식   |
| ---- | ----- | ---- |
| Name | Value | Type |
| [0]  | 1     | int  |
| [1]  | 10    | int  |
| [2]  | 3     | int  |
| [3]  | 8     | int  |
| [4]  | 5     | int  |
| [5]  | 6     | int  |
| [6]  | 7     | int  |
| [7]  | 4     | int  |
| [8]  | 9     | int  |
| [9]  | **2** | int  |

### 정리
#### TArray & TSet 시간 복잡도 비교

||**TArray**|**TSet**|
|---|---|---|
|접근|O(1)|O(1)*|
|검색|O(N)|O(1)|
|삽입|O(N)|O(1)|
|삭제|O(N)|O(1)|
|메모리|연속된 메모리 (빈틈없음)|희소 배열 (Invalid 존재)|
|특징|최고의 접근/순회 성능|빠른 중복 감지 및 검색|

> _TSet의 접근은 이터레이터를 통하거나 해시를 통한 조회를 의미하며, TSet을인덱스로 임의 접근하는 것은 일반적인 사용법이 아님._
>

- 게임 로직의 대부분은 `TArray`로 해결된다.
- 하지만, 빈번한 검색과 중복 방지가 필요할때는 `TSet`으로의 전환을 고려하자.

## 2. UStruct & Map

### UStruct (언리얼 구조체)

여러 변수를 하나의 묶음으로 관리할 수 있게 해주는 사용자 정의 데이터 타입.
#### 특징

- **경량 객체:** 데이터 저장 및 전송에 특화되어 있으며, `UObject`보다 가볍다.
- **명명 규칙:** 언리얼 구조체의 이름은 접두사 `F`로 시작 (예: `FStudentData`).
- **리플렉션 지원 (`GENERATED_BODY`)**
    - 엔진 내부적으로는 `UScriptStruct` 클래스로 구현
- **제약 사항**
    - `UPROPERTY()`를 통해 변수(속성)는 리플렉션에 노출 가능
    - 단, `UFUNCTION()` 매크로는 사용X (블루프린트에서 호출 가능한 함수 생성 불가). C++ 멤버 함수 자체는 생성 가능
- **메모리 관리**
    - `UObject`와 달리 **가비지 컬렉터(GC)의 자동 관리를 받지 않는다.**
    - 주로 스택(Stack)에 할당하거나, 다른 클래스의 멤버 변수로 포함되어 사용
    - `NewObject<T>()` API를 사용할 수 없으며, `new` 연산자나 스택 할당을 사용

#### 내부 구조 (리플렉션 계층)

![alt text](image-3.png)
- `UStruct`는 `UField`를 상속
- 내부에 `UField* Next` 포인터 등을 통해 구조체 안에 정의된 속성(Property)들을 리스트 형태로 연결하여 관리 (위 그림에 포함(composition)관계)
- **비교:** `UClass`는 함수(`UFunction`) 정보까지 포함하지만, `UScriptStruct`는 데이터만

### 실습 코드
#### 구조체 & TArray 활용

**MyGameInstance.h** : 배열로 구조체 관리 예제
```cpp
#pragma once
#include "CoreMinimal.h"
#include "Engine/GameInstance.h"
#include "MyGameInstance.generated.h"

// 1. 구조체 선언
USTRUCT()
struct FStudentData
{
	GENERATED_BODY()
	
	// 기본 생성자 (리플렉션시 필요)
	FStudentData()
	{
		Name = TEXT("기본이름");
		Order = -1;
	}
	
	// 임의 생성자
	FStudentData(FString InName, int32 InOrder) : Name(InName), Order(InOrder) {}

	UPROPERTY()
	FString Name;

	UPROPERTY()
	int32 Order;
};

// 2. 클래스 선언
UCLASS()
class UNREALCONTAINER_API UMyGameInstance : public UGameInstance
{
	GENERATED_BODY()

public:
	virtual void Init() override;

private:
	// 일반 구조체 배열 (GC관리 대상 아님)
	TArray<FStudentData> StudentsData;
	
	// 언리얼 오브젝트 포인터 배열
	// TArray 내부에서 포인터를 관리할때는 UPROPERTY() 매크로 필수
	// 없으면, GC가 참조 인식을 못해 객체를 삭제함 (Dangling Pointer - 크래시!)
	UPROPERTY() 
	TArray<TObjectPtr<class UStudent>> Students;
};

```

#### TArray 사용 시 주의사항
![alt text](image-4.png)
- **일반 C++ 타입 / 구조체 (`FStudentData`)**
	- `TArray`가 값 자체를 복사해서 들고 있으므로 `UPROPERTY()`가 없어도 동작에 치명적인 문제 없음 (직렬화 제외)
- **언리얼 오브젝트 포인터 (`TArray<UObject*>`)**
    - `UPROPERTY()` 매크로 필요


### TMap

#### STL map vs TMap
|   **특징**   | **std::map (C++ STL)** |      **TMap (Unreal)**      |
| :--------: | :--------------------: | :-------------------------: |
|  **자료구조**  |  이진 트리 (Binary Tree)   |     해시 테이블 (Hash Table)     |
| **유사 STL** |           -            |  `std::unordered_map`과 유사   |
|   **정렬**   |     Key 기준 자동 정렬됨      |    정렬되지 않음 (입력 순서 보장 X)     |
|  **메모리**   |  노드 기반 (메모리 파편화 가능성)   | **희소 배열 (Sparse Array)** 기반 |
|   **성능**   | 검색/삽입/삭제: $O(\log N)$  |     검색/삽입/삭제: 평균 $O(1)$     |
#### TMap 구조 및 특징

![alt text](image-5.png)

- **Key-Value 쌍** Key와 Value의 튜플 데이터(`TPair<Key, Value>`)를 관리
- **희소 배열 구조**
    - 데이터 삭제 시 메모리를 재할당(Realloc)하거나 당겨오지 않고, 해당 자리를 '비어있음'으로 표시
    - 이 덕분에 STL보다 **캐시 적중률(Cache Locality)**이 높고 순회 속도가 빠름
- **TMultiMap** 중복된 Key를 허용해야 할 경우 사용 (`TMap`은 Key 중복 불가능, 덮어씌워짐)


#### 선언 및 사용
```cpp
// Key: int32, Value: FString
TMap<int32, FString> StudentMap;

// 데이터 추가 (기존 Key가 있으면 덮어씀)
StudentMap.Add(1, TEXT("이름1"));
StudentMap.Emplace(2, TEXT("이름2")); 
```
> `TMap`이나 `TSet`의 Key로 커스텀 구조체(`FStruct`)를 쓰려면 전역 함수 `GetTypeHash`를 반드시 오버로딩

### 시간복잡도 비교
| **구분**               | **TArray (동적 배열)** | **TSet / TMap (해시 테이블)** |
| -------------------- | ------------------ | ------------------------ |
| **인덱스 접근**           | **$O(1)$**         | 불가능                      |
| **검색 (Find)**        | $O(N)$             | **평균 $O(1)$**            |
| **삽입 (Add/Emplace)** | $O(N)$             | **평균 $O(1)$**            |
| **삭제 (Remove)**      | $O(N)$             | **평균 $O(1)$**            |
| **메모리 특징**           | 연속된 메모리 (빈틈 없음)    | 희소 배열 (중간에 빈틈 존재)        |
|                      | 순차 접근/순회에 유리       | 빠른 검색에 유리                |

## 3. UE GC & FGCObject

### C++ 언어 메모리 관리의 문제점과 GC
- 잘못된 포인터 사용 예시
    - 메모리 누수 (Leak) : new <-> delete 짝을 못 맞춤. 힙에 메모리가 그대로 남음
    - 허상 포인터 (Dangling Pointer) : 이미 해제하여 무효화된 오브젝트의 주소를 가리키는 포인터
    - 와일드 포인터 (Wild Pointer) : 값이 초기화되지 않아 엉뚱한 주소를 가리키는 포인터
        

#### GC 시스템
- 동적으로 생성된 모든 오브젝트 정보를 모아둔 저장소를 사용해 사용되지 않는 메모리를 추적
- 마크-스윕(Mark-Sweep) 방식
    - GCCycle 기본값 60초
- 병렬처리, 클러스터링 - 성능 향상을 위함
    

#### GC를 위한 객체 저장소
- GUObjectArray: 관리되는 모든 UObject 정보를 저장하는 전역 변수
    - <Object, Flag> 구조로 관리
        
- 각 요소에는 플래그(Flag)가 설정
    - Garbage Flag : 참조가 없어 회수 예정
    - RootSet Flag : 참조가 없어도 회수X (특별한 오브젝트)
        

#### GC의 메모리 회수
- 지정된 시간에 따라 주기적으로 메모리 회수 (기본 값 60초)
- Garbage Flag로 설정된 오브젝트를 파악하고 메모리를 안전하게 회수
- Garbage Flag는 수동으로 설정 X, 시스템이 알아서 설정함
    
    한 번 생성된 언리얼 오브젝트는 바로 삭제가 불가능함. `Delete` 키워드로 삭제하는 게 아님, 레퍼런스 정보를 없애는 것으로 GC가 자동으로 메모리를 회수하도록 설정
    

#### RootSet Flag 설정
- `AddToRoot` 함수를 호출해 루트셋 플래그를 설정하면 최초 탐색 목록으로 설정됨
    - `RootSet`으로 설정된 언리얼 오브젝트는 메모리 회수로부터 보호받음
- `RemoveFromRoot` 함수를 호출해 루트셋 플래그를 제거할 수 있음
    
_콘텐츠를 만들 때 권장하는 방식은 아님_
    

#### 언리얼 오브젝트를 통한 포인터 문제의 해결
- 메모리 누수 문제
    - GC를 통해 자동 해결
    - _C++ 오브젝트는 직접 신경 써야 함 (or 스마트 포인터 사용)_
        
- 댕글링 포인터 문제
    - 탐지를 위한 함수 제공 `::IsValid()`
    - _C++ 오브젝트는 직접 신경 써야 함 (or 스마트 포인터 사용)_
        
- 와일드 포인터 문제
    - UPROPERTY 속성을 지정하면 자동으로 `nullptr`로 초기화해 줌
    - _C++ 오브젝트의 포인터는 직접 `nullptr`로 초기화 필요 (or 스마트 포인터 사용)_
        

#### 회수되지 않는 언리얼 오브젝트
- 언리얼 엔진 방식으로 참조를 설정한 언리얼 오브젝트
    - UPROPERTY로 참조된 언리얼 오브젝트 (대부분 이걸 사용)
    - AddReferencedObjects 함수를 통해 참조를 설정한 오브젝트
        
- RootSet으로 지정된 언리얼 오브젝트
    
오브젝트 포인터는 가급적 `UPROPERTY`로 선언하고, 메모리는 가비지 컬렉터가 자동으로 관리하도록 위임한다.
    

#### 일반 클래스에서 언리얼 오브젝트를 관리하는 경우?
- UPROPERTY를 사용하지 못하는 일반 C++ 클래스가 언리얼 오브젝트를 관리해야 하는 경우
- `FGCObject` 클래스를 상속받은 후 `AddReferencedObjects` 함수를 구현한다
- 함수 구현부에서 관리할 언리얼 오브젝트를 추가해 줌
    
    아래 실습에서 직접 사용해보자.
    

#### 언리얼 오브젝트의 관리 원칙
- 생성된 언리얼 오브젝트를 유지하기 위해 레퍼런스 참조 방법을 설계할 것
    - 언리얼 오브젝트 내의 언리얼 오브젝트 : UPROPERTY 사용
    - 일반 C++ 내의 언리얼 오브젝트 : FGCObject의 상속 후 구현
- 생성된 언리얼 오브젝트는 강제로 지우려 하지 말 것
    - 참조를 끊는다는 생각으로 설계
    - GC에게 회수를 재촉 가능 (ForceGarbageCollection 함수)
    - 콘텐츠 제작에서 Destroy 함수를 사용할 수 있으나, 결국 내부 동작은 똑같음 (GC 위임)
        

### 실습

#### GC 테스트 환경 제작
- 프로젝트 설정에서 GCCycle 시간을 3초로 단축 설정
- 새로운 GameInstance의 두 함수를 오버라이드
    - Init: 어플리케이션이 초기화될 때 호출
    - Shutdown: 어플리케이션이 종료될 때 호출
        
- 테스트 시나리오
    - 플레이 버튼을 누를 때 Init 함수에서 오브젝트를 생성
    - 3초 이상 대기해 GC 발동
    - 플레이 중지를 눌러 Shutdown 함수에서 생성한 오브젝트의 유효성을 확인
        

#### 실습 1. UObject의 UPROPERTY() 유무 차이

**MyGameInstance.h**



```cpp
private:
	TObjectPtr<class UStudent> NonPropStudent;
	
	UPROPERTY()
	TObjectPtr<class UStudent> PropStudent;
};
```

**MyGameInstance.cpp**



```cpp
NonPropStudent = NewObject<UStudent>(); // UPROPERTY() X

PropStudent = NewObject<UStudent>(); // UPROPERTY() O
```

댕글링 포인터 문제 발생. (UPROPERTY가 없어 GC가 정리)



```
LogTemp: NonPropStudent - 널 포인터가 아닌 언리얼 오브젝트
LogTemp: NonPropStudent - 유효하지 않은 언리얼 오브젝트

LogTemp: PropStudent - 널 포인터가 아닌 언리얼 오브젝트
LogTemp: PropStudent - 유효한 언리얼 오브젝트
```

---

#### 실습 2. TArray<TPtr*> UPROPERTY() 유무 차이

**MyGameInstance.h**


```cpp
TArray<TObjectPtr<class UStudent>> NonPropStudents;

UPROPERTY()
TArray<TObjectPtr<class UStudent>> PropStudents;
```

**MyGameInstance.cpp**


```cpp
// 실습 2
NonPropStudents.Add(NewObject<UStudent>());

PropStudents.Add(NewObject<UStudent>());
```

UPROPERTY()가 없을 경우 배열 내부에 Ptr에 댕글링 포인터 발생 (GC 정리)


```
LogTemp: NonPropStudents[0] - 널 포인터가 아닌 언리얼 오브젝트
LogTemp: NonPropStudents[0] - 유효하지 않은 언리얼 오브젝트

LogTemp: PropStudents[0] - 널 포인터가 아닌 언리얼 오브젝트
LogTemp: PropStudents[0] - 유효한 언리얼 오브젝트
```

---

#### 실습 3. 일반 C++ 객체 안에 있는 UObject

**MyGameInstance.h**


```cpp
class FStudentManager* StudentManager = nullptr;
```

**MyGameInstance.cpp**


```cpp
// 실습 3
// Manager는 일반 C++ 객체
// 안에 있는 UObject를 관리할 수 있는 능력이 전혀 없음
// 이 클래스는 UProperty 같은 걸 쓸 수 없기 때문에
// GC가 발동되면 안에 있는 UObject가 가비지 컬렉션 대상이 되어버림
StudentManager = new FStudentManager(NewObject<UStudent>());
```

댕글링 포인터 발생 (C++ 내부 객체를 GC가 정리)


```
LogTemp: StudentInManager - 널 포인터가 아닌 언리얼 오브젝트
LogTemp: StudentInManager - 유효하지 않은 언리얼 오브젝트
```

#### 실습 4. FGCObject로 C++ 객체 내부 보호

`FGCObject`를 상속받고 다음 2개의 함수를 구현해야 한다.

**GCObject.h**


```cpp
virtual void AddReferencedObjects( FReferenceCollector& Collector ) = 0;

/** Overload this method to report a name for your referencer */
virtual FString GetReferencerName() const = 0;
```

아래와 같이 먼저 상속을 받은 후

**StudentManager.h**


```cpp
class UNREALMEMORY_API FStudentManager : public FGCObject
{
public:
	FStudentManager(class UStudent* InStudent) : SafeStudent(InStudent) {}
	
	// 함수 오버라이드 1 
	virtual void AddReferencedObjects(FReferenceCollector& Collector) override;
	
	// 함수 오버라이드 2
	virtual FString GetReferencerName() const override
	{
		return TEXT("FStudentManager");
	}
	
private:
	class UStudent* SafeStudent = nullptr;
};
```

`AddReferencedObjects`를 마저 구현한다: `AddReferencedObject(UStudent*)`

**StudentManager.cpp**


```cpp
#include "StudentManager.h"
#include "Student.h"

void FStudentManager::AddReferencedObjects(FReferenceCollector& Collector)
{
	if (SafeStudent->IsValidLowLevel())
	{
		Collector.AddReferencedObject(SafeStudent);
	}
}
```

### 정리
#### 1. C++ 메모리 관리의 한계와 GC의 필요성
- **문제점:** C++의 수동 메모리 관리는 누수(Leak), 댕글링 포인터(Dangling), 와일드 포인터(Wild) 등의 치명적인 오류를 유발하기 쉽다.
- **해결책:** 언리얼 엔진은 가비지 컬렉션(GC) 시스템을 도입하여 사용되지 않는 메모리를 자동으로 회수하고, 포인터의 유효성을 관리한다.
    

#### 2. GC(Garbage Collection)의 동작 원리
- **Mark-Sweep 방식:** 지정된 주기(기본 60초)마다 어플리케이션을 일시 정지하고 메모리를 검사한다.
- **RootSet:** GC의 시작점. 여기에 등록된 객체와, 그 객체가 참조하는 모든 객체는 '사용 중'으로 간주하여 회수하지 않는다.
- **회수 대상:** RootSet에서 도달할 수 없는(Unreachable) 객체는 가비지(Garbage)로 간주하여 메모리를 해제한다.
    

#### 3. 언리얼 오브젝트(UObject) 보호 방법

GC가 멀쩡한 오브젝트를 회수해가지 않도록 '참조'를 명확히 해야 한다.
1. **언리얼 오브젝트 내부:** 멤버 변수 포인터에 반드시 `UPROPERTY()` 매크로를 붙인다. (가장 권장됨)
2. **일반 C++ 클래스 내부:** `FGCObject`를 상속받고 `AddReferencedObjects` 함수를 오버라이드하여 참조를 알린다.
3. **특수 상황:** `AddToRoot` 함수로 강제 보호할 수 있으나, 관리가 어려워 권장하지 않는다.
    

#### 4. 안전한 언리얼 코딩 표준
- **선언:** `UObject`를 가리키는 모든 포인터는 `TObjectPtr<T>`와 `UPROPERTY()`를 조합하여 선언한다.
    - 자동 초기화(nullptr), 댕글링 포인터 감지, 참조 카운팅이 자동으로 처리된다.
- **생성:** `new` 대신 `NewObject<T>()`를 사용한다.
- **소멸:** `delete`를 절대 직접 호출하지 않는다.
    - 필요 없다면 `nullptr`를 대입해 참조를 끊거나, `ConditionalBeginDestroy()` 등을 사용해 GC에게 처리를 위임한다.
- **검증:** 포인터 사용 전 `IsValid()` 또는 `::IsValid()`로 유효성을 검증하는 습관을 들인다.


---
#### 실제로 코딩할때..
##### 1. UPROPERTY() 필수
- `UObject` 상속 클래스의 멤버 변수 포인터를 선언할 때 `UPROPERTY()` 매크로를 잊지 말자.
    - 이걸 빼먹으면 GC가 마음대로 메모리를 회수해간다.
        
##### 2. NewObject\<T\>() 사용
- `UObject`를 생성할 때 습관적으로 C++의 `new`를 쓰지 말고, 반드시 `NewObject<T>()`를 사용하자.
    - `new`로 만든 `UObject`는 GC의 보호를 전혀 받지 못한다.
        

##### 3. IsValid() 습관화
- 포인터 변수에 접근(`->`)하기 전, `IsValid()` 혹은 `::IsValid()`로 유효성을 체크하는 습관을 가지자.

##### 4. 일반 클래스는 조심 (FGCObject)
- 일반 C++ 클래스(구조체, 매니저 등)에 `UObject` 포인터를 멤버로 넣어야 한다면 `FGCObject` 상속을 고려하자.
    - 일반 클래스는 `UPROPERTY`를 못 쓴다. 그냥 두면 댕글링 포인터가 되어버린다.
        

##### 5. Destroy()의 GC 시차
- `Actor->Destroy()`를 호출했다고 해서 그 즉시 메모리가 `null`이 되는 게 아님을 기억하자.
    - GC가 돌기 전까지는 삭제 대기(Pending Kill) 상태로 메모리에 남아있다. 이 시차를 조심하자.

앞서 언리얼의 자료구조와 메모리 관리 방식을 정리했다. 이어서 메모리에 생성된 데이터를 저장하고 불러오는 직렬화부터 에셋 관리, 모듈 시스템까지 살펴보자.

> 언리얼 엔진의 데이터 저장 방식부터 모듈 시스템까지 묶어서 정리하였다.
---

## 4. 직렬화 (Serialization)

언리얼에서 UObject의 데이터를 저장하고 불러들이는 기본 원리이다.

### 4.1 직렬화와 언리얼의 방식

* **직렬화(Serialization):** 메모리 상의 오브젝트를 디스크 저장이나 네트워크 전송이 가능한 바이트 스트림(Byte Stream)으로 변환하는 과정이다. 역직렬화(Deserialization)는 그 반대다.
* **언리얼의 구현:** 언리얼은 `FArchive` 클래스와 시프트 연산자(`<<`)를 재정의하여 사용한다.
* 저장과 로딩 모두 `Ar << Data` 하나의 코드로 통일하여 작성한다. (아카이브 내부 상태인 `IsLoading()`, `IsSaving()`이 방향을 결정함)

### 4.2 실습: 일반 C++ 구조체 직렬화

가장 기초적인 단계로 일반 구조체를 파일로 입출력하는 방법이다.

```cpp
struct FStudentData
{
    int32 Order = -1;
    FString Name = TEXT("기본이름");

    // 직렬화를 위한 연산자 오버로딩 (FArchive 통로 약속)
    friend FArchive& operator<<(FArchive& Ar, FStudentData& InData)
    {
        Ar << InData.Order;
        Ar << InData.Name;
        return Ar;
    }
};

// 파일 저장 예시
const FString RawDataAbsolutePath = FPaths::Combine(*SavedDir, TEXT("RawData.bin"));
FStudentData RawDataSrc(16, TEXT("홍길동"));

FArchive* FileWriterAr = IFileManager::Get().CreateFileWriter(*RawDataAbsolutePath);
if (FileWriterAr)
{
    *FileWriterAr << RawDataSrc; // 오버로딩된 operator<< 호출
    FileWriterAr->Close();
    delete FileWriterAr;
}

```

### 4.3 실습: UObject 직렬화 (2단계 방식)

`UObject`는 자체적으로 `Serialize` 함수를 가진다. 보통 객체를 **메모리 버퍼**로 먼저 변환한 뒤, 그 버퍼를 **파일**로 저장하는 2단계 방식을 주로 사용한다.

```cpp
// 1. 객체를 메모리(Buffer)에 쓰기
TArray<uint8> BufferArray;
FMemoryWriter MemoryWriterAr(BufferArray); 
StudentSrc->Serialize(MemoryWriterAr); 

// 2. 메모리를 파일에 쓰기 (TUniquePtr 활용으로 자동 메모리 해제)
if (TUniquePtr<FArchive> FileWriterAr = TUniquePtr<FArchive>(IFileManager::Get().CreateFileWriter(*ObjectPath)))
{
    *FileWriterAr << BufferArray; 
    FileWriterAr->Close();
}

```

> **JSON 직렬화 팁**
> JSON 포맷을 사용하려면 `Build.cs`에 반드시 `"Json"`, `"JsonUtilities"` 모듈을 추가해야 한다.
> * 흐름: `[UObject] <-> (Converter) <-> [FJsonObject] <-> (Serializer) <-> [String]`
> 
> 

---

## 5. 패키지(Package)와 에셋(Asset)

직렬화된 데이터를 에디터가 인식할 수 있는 `.uasset` 형태로 관리하는 구조이다.

### 5.1 패키지와 에셋의 관계

* 패키지 (`UPackage`): 여러 언리얼 오브젝트를 포장하는 최상위 오브젝트이다.
* 에셋 (Asset): 패키 내부에 포함된 오브젝트 중 에디터 콘텐츠 브라우저에 노출되는 메인 오브젝트이다.
* *일반적으로 1개의 패키지는 1개의 에셋을 가진다.*

### 5.2 오브젝트 패스와 에셋 로딩 전략

에셋은 메모리 관리를 위해 고유한 경로인 오브젝트 패스 (Object Path)로 관리된다.

* 형식: `패키지명.에셋명` (예: `/Game/Student.TopStudent`)

메모리 부하를 줄이기 위해 필요한 시점에 로딩하는 전략을 사용한다.

1. 생성자 로딩 (`ConstructorHelpers`): 클래스 생성자에서 미리 로드. (에러 시 크래시 주의)
2. 동기 로딩 (`LoadObject`): 런타임에 즉시 로드. (프레임 드랍 유발 가능)
3. 비동기 로딩 (`StreamableManager`): 백그라운드에서 로딩 후 콜백 실행. (대규모 게임 필수)

```cpp
// 비동기 로딩 예시
FStreamableManager StreamableManager;
const FString Path = TEXT("/Game/Student.TopStudent");

StreamableManager.RequestAsyncLoad(Path, [&]() 
{
    // 로딩 완료 후 실행될 람다
});

```

---

## 6. 모듈(Module)과 플러그인(Plugin)

저장된 데이터와 작성된 코드들이 실제로 어떻게 엔진에서 뭉쳐서 돌아가는지에 대한 구조이다.

### 6.1 C++ 프로젝트와 모듈

언리얼 엔진의 모든 소스 코드는 `모듈(Module)` 단위로 구성된다.

* 블루프린트 프로젝트는 엔진 기본 모듈만 사용하지만, C++ 프로젝트는 개발자가 직접 작성한 커스텀 C++ 모듈을 엔진에 추가하여 작동하는 원리이다.
* 컴파일 결과물은 에디터용 빌드 시 `DLL 동적 라이브러리` 형태로 생성된다.

### 6.2 UBT (Unreal Build Tool)

언리얼은 멀티 플랫폼 빌드를 위해 Visual Studio에 종속되지 않고 자체적인 UBT (C# 프로그램)를 사용한다.

이를 위해 두 가지 중요한 C# 설정 파일이 필요하다.

* `.Target.cs` (타겟 설정): 게임/에디터 등 전체 솔루션의 빌드 환경 설정.
* `.Build.cs` (모듈 설정): 특정 모듈의 의존성(위의 JSON 모듈 추가 등) 설정.

**[UE 5.7 기준 Editor 타겟 파일 예시]**

```csharp
using UnrealBuildTool;
using System.Collections.Generic;

public class UnrealBuildSystemEditorTarget : TargetRules
{
    public UnrealBuildSystemEditorTarget(TargetInfo Target) : base(Target)
    {
        Type = TargetType.Editor;
        DefaultBuildSettings = BuildSettingsVersion.V6;
        IncludeOrderVersion = EngineIncludeOrderVersion.Unreal5_7;
        CppStandard = CppStandardVersion.Cpp20; // C++20 지원
        
        bOverrideBuildEnvironment = true; 
        ExtraModuleNames.AddRange(new string[] { "UnrealBuildSystem" });
    }
}

```

---

## 요약 (System Architecture Flow)

1. 코드 (Module): `.Build.cs`와 `.Target.cs`를 통해 C++ 코드를 UBT가 DLL 모듈로 컴파일한다.
2. 데이터 생성 (Serialization): 컴파일된 코드가 실행되며 `FArchive`를 통해 데이터를 직렬화한다.
3. 포장 및 관리 (Package & Asset): 직렬화된 데이터는 `UPackage`로 묶여 콘텐츠 브라우저에 `.uasset`으로 노출되며, 오브젝트 패스를 통해 효율적으로 로드된다.