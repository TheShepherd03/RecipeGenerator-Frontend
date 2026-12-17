import { HttpErrorResponse } from '@angular/common/http';
import { dayNumber, pickOfTheDay, pickSliceOfTheDay } from './featured';
import {
  isNotFound,
  RATE_LIMITED_MESSAGE,
  SERVER_ERROR_MESSAGE,
  SERVER_UNREACHABLE_MESSAGE,
  toUserMessage,
  UPSTREAM_DOWN_MESSAGE,
} from './http-error';
import { mealDbImageLoader } from './mealdb-image-loader';
import { capitalise, pageTitle } from './page-title';

const error = (status: number, body: unknown = null) =>
  new HttpErrorResponse({ status, error: body, url: '/api/x' });

describe('toUserMessage', () => {
  it('explains network, upstream, rate-limit and server failures', () => {
    expect(toUserMessage(error(0), 'x')).toBe(SERVER_UNREACHABLE_MESSAGE);
    expect(toUserMessage(error(502), 'x')).toBe(UPSTREAM_DOWN_MESSAGE);
    expect(toUserMessage(error(429), 'x')).toBe(RATE_LIMITED_MESSAGE);
    expect(toUserMessage(error(500), 'x')).toBe(SERVER_ERROR_MESSAGE);
  });

  it('uses the fallback for 404s and unknown errors', () => {
    expect(toUserMessage(error(404, { message: 'Recipe 1 was not found.' }), 'Gone')).toBe('Gone');
    expect(toUserMessage(new Error('boom'), 'Fallback')).toBe('Fallback');
  });

  it("surfaces the API's validation messages", () => {
    expect(toUserMessage(error(400, { message: ['a', 'b'] }), 'x')).toBe('a. b');
    expect(toUserMessage(error(400, { message: 'Bad id' }), 'x')).toBe('Bad id');
    expect(toUserMessage(error(400, {}), 'x')).toBe('x');
  });

  it('isNotFound only matches 404 responses', () => {
    expect(isNotFound(error(404))).toBeTrue();
    expect(isNotFound(error(400))).toBeFalse();
    expect(isNotFound(new Error('404'))).toBeFalse();
  });
});

describe('mealDbImageLoader', () => {
  const photo = 'https://www.themealdb.com/images/media/meals/wvpsxx1468256321.jpg';

  it('picks the smallest TheMealDB rendition that covers the width', () => {
    expect(mealDbImageLoader({ src: photo, width: 200 })).toBe(`${photo}/small`);
    expect(mealDbImageLoader({ src: photo, width: 350 })).toBe(`${photo}/medium`);
    expect(mealDbImageLoader({ src: photo, width: 480 })).toBe(`${photo}/large`);
    expect(mealDbImageLoader({ src: photo, width: 700 })).toBe(photo);
    expect(mealDbImageLoader({ src: photo })).toBe(photo);
  });

  it('leaves other images alone', () => {
    const category = 'https://www.themealdb.com/images/category/beef.png';
    expect(mealDbImageLoader({ src: category, width: 200 })).toBe(category);
  });
});

describe('featured picks', () => {
  const monday = new Date(2026, 11, 14, 9);
  const mondayNight = new Date(2026, 11, 14, 23, 59);
  const tuesday = new Date(2026, 11, 15, 0, 1);

  it('changes once a day', () => {
    expect(dayNumber(monday)).toBe(dayNumber(mondayNight));
    expect(dayNumber(tuesday)).toBe(dayNumber(monday) + 1);
  });

  it('cycles through the list', () => {
    const items = ['a', 'b', 'c'];
    expect(pickOfTheDay(items, tuesday)).not.toBe(pickOfTheDay(items, monday));
    expect(pickOfTheDay([], monday)).toBeUndefined();
  });

  it('takes a wrapping slice of the requested size', () => {
    const items = ['a', 'b', 'c', 'd', 'e'];
    const slice = pickSliceOfTheDay(items, monday, 4);
    expect(slice.length).toBe(4);
    expect(new Set(slice).size).toBe(4);
    expect(pickSliceOfTheDay(['a', 'b'], monday, 4)).toEqual(['a', 'b']);
  });
});

describe('page titles', () => {
  it('appends the app name', () => {
    expect(pageTitle('Browse')).toBe('Browse | RecipeGen');
    expect(pageTitle()).toBe('RecipeGen');
    expect(capitalise('seafood')).toBe('Seafood');
  });
});
