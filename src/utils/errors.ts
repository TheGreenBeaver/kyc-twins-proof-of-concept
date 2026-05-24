export class ErrorWithProps extends Error {
  public readonly props: object;

  constructor(message: string, props: object) {
    super(message);
    this.props = props;
  }
}

export class PermissionError extends Error {
  public readonly props?: object;

  constructor(message: string, props?: object) {
    super(message);
    this.props = props;
  }
}
