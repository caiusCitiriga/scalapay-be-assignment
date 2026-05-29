import { ErrorUtils } from './error.utils';

describe('ErrorUtils.getMessageError', () => {
  it('returns the message when given an Error with a message', () => {
    expect(ErrorUtils.getMessageError(new Error('boom'))).toBe('boom');
  });

  it('returns the name when the Error message is empty', () => {
    const err = new Error('');
    expect(ErrorUtils.getMessageError(err)).toBe('Error');
  });

  it('returns the string itself when given a plain string', () => {
    expect(ErrorUtils.getMessageError('something went wrong')).toBe(
      'something went wrong',
    );
  });

  it('returns JSON.stringify of the value for unknown types', () => {
    const obj = { code: 42 };
    expect(ErrorUtils.getMessageError(obj)).toBe(JSON.stringify(obj));
  });
});
