import { Observable, OperatorFunction, SchedulerLike, asyncScheduler, concat } from 'rxjs';
import { connect, debounceTime, take } from 'rxjs/operators';

export function debounceTimeAfter<T>(
    amount: number,
    dueTime: number,
    scheduler: SchedulerLike = asyncScheduler,
): OperatorFunction<T, T> {
    return connect((shared$: Observable<T>) =>
        concat(shared$.pipe(take(amount)), shared$.pipe(debounceTime(dueTime, scheduler))),
    );
}

export function debounceTimeAfterFirst<T>(
    dueTime: number,
    scheduler: SchedulerLike = asyncScheduler,
): OperatorFunction<T, T> {
    return debounceTimeAfter<T>(1, dueTime, scheduler);
}