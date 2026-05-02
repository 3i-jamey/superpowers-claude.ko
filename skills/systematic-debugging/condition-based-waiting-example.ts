// 조건 기반 대기 유틸리티의 완전한 구현
// 출처: Lace 테스트 인프라 개선 (2025-10-03)
// 컨텍스트: 임의 timeout을 대체해 flaky 테스트 15개를 수정함

import type { ThreadManager } from '~/threads/thread-manager';
import type { LaceEvent, LaceEventType } from '~/threads/types';

/**
 * 스레드에 특정 이벤트 타입이 나타날 때까지 대기
 *
 * @param threadManager - 조회할 thread manager
 * @param threadId - 이벤트를 확인할 스레드
 * @param eventType - 대기할 이벤트 타입
 * @param timeoutMs - 최대 대기 시간 (기본 5000ms)
 * @returns 처음 매칭된 이벤트로 resolve되는 Promise
 *
 * 예시:
 *   await waitForEvent(threadManager, agentThreadId, 'TOOL_RESULT');
 */
export function waitForEvent(
  threadManager: ThreadManager,
  threadId: string,
  eventType: LaceEventType,
  timeoutMs = 5000
): Promise<LaceEvent> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const check = () => {
      const events = threadManager.getEvents(threadId);
      const event = events.find((e) => e.type === eventType);

      if (event) {
        resolve(event);
      } else if (Date.now() - startTime > timeoutMs) {
        reject(new Error(`Timeout waiting for ${eventType} event after ${timeoutMs}ms`));
      } else {
        setTimeout(check, 10); // 효율을 위해 10ms마다 폴링
      }
    };

    check();
  });
}

/**
 * 주어진 타입의 이벤트가 특정 개수에 도달할 때까지 대기
 *
 * @param threadManager - 조회할 thread manager
 * @param threadId - 이벤트를 확인할 스레드
 * @param eventType - 대기할 이벤트 타입
 * @param count - 대기할 이벤트 개수
 * @param timeoutMs - 최대 대기 시간 (기본 5000ms)
 * @returns count에 도달하면 모든 매칭 이벤트로 resolve되는 Promise
 *
 * 예시:
 *   // AGENT_MESSAGE 이벤트 2개 대기 (최초 응답 + 후속)
 *   await waitForEventCount(threadManager, agentThreadId, 'AGENT_MESSAGE', 2);
 */
export function waitForEventCount(
  threadManager: ThreadManager,
  threadId: string,
  eventType: LaceEventType,
  count: number,
  timeoutMs = 5000
): Promise<LaceEvent[]> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const check = () => {
      const events = threadManager.getEvents(threadId);
      const matchingEvents = events.filter((e) => e.type === eventType);

      if (matchingEvents.length >= count) {
        resolve(matchingEvents);
      } else if (Date.now() - startTime > timeoutMs) {
        reject(
          new Error(
            `Timeout waiting for ${count} ${eventType} events after ${timeoutMs}ms (got ${matchingEvents.length})`
          )
        );
      } else {
        setTimeout(check, 10);
      }
    };

    check();
  });
}

/**
 * 커스텀 predicate에 매칭되는 이벤트가 나올 때까지 대기
 * 타입뿐 아니라 이벤트 데이터를 검사해야 할 때 유용
 *
 * @param threadManager - 조회할 thread manager
 * @param threadId - 이벤트를 확인할 스레드
 * @param predicate - 이벤트가 매칭되면 true를 반환하는 함수
 * @param description - 에러 메시지에 쓰일 사람이 읽을 수 있는 설명
 * @param timeoutMs - 최대 대기 시간 (기본 5000ms)
 * @returns 처음 매칭된 이벤트로 resolve되는 Promise
 *
 * 예시:
 *   // 특정 ID를 가진 TOOL_RESULT 대기
 *   await waitForEventMatch(
 *     threadManager,
 *     agentThreadId,
 *     (e) => e.type === 'TOOL_RESULT' && e.data.id === 'call_123',
 *     'TOOL_RESULT with id=call_123'
 *   );
 */
export function waitForEventMatch(
  threadManager: ThreadManager,
  threadId: string,
  predicate: (event: LaceEvent) => boolean,
  description: string,
  timeoutMs = 5000
): Promise<LaceEvent> {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const check = () => {
      const events = threadManager.getEvents(threadId);
      const event = events.find(predicate);

      if (event) {
        resolve(event);
      } else if (Date.now() - startTime > timeoutMs) {
        reject(new Error(`Timeout waiting for ${description} after ${timeoutMs}ms`));
      } else {
        setTimeout(check, 10);
      }
    };

    check();
  });
}

// 실제 디버깅 세션에서 가져온 사용 예시:
//
// BEFORE (flaky):
// ---------------
// const messagePromise = agent.sendMessage('Execute tools');
// await new Promise(r => setTimeout(r, 300)); // 도구가 300ms 안에 시작되길 기대
// agent.abort();
// await messagePromise;
// await new Promise(r => setTimeout(r, 50));  // 결과가 50ms 안에 도착하길 기대
// expect(toolResults.length).toBe(2);         // 무작위로 실패함
//
// AFTER (reliable):
// ----------------
// const messagePromise = agent.sendMessage('Execute tools');
// await waitForEventCount(threadManager, threadId, 'TOOL_CALL', 2); // 도구가 시작될 때까지 대기
// agent.abort();
// await messagePromise;
// await waitForEventCount(threadManager, threadId, 'TOOL_RESULT', 2); // 결과를 기다림
// expect(toolResults.length).toBe(2); // 항상 성공
//
// 결과: 통과율 60% → 100%, 실행 속도 40% 빨라짐
