#include <bits/stdc++.h>
using namespace std;

// Q: (LeetCode 1106) Evaluate a boolean expression given as a string:
//      't' is true, 'f' is false,
//      !(e) is the opposite of e,
//      &(e1,e2,...) is true if all are true,
//      |(e1,e2,...) is true if at least one is true.
//    The expression is always valid.
//    (The sheet links this problem for "Evaluate Boolean Expression to True". The
//    counting problem with that name is
//    04-evaluate_boolean_expression_to_true.cpp.)
//
// Example:
//   "&(|(f))"               ->  false
//   "|(f,f,f,t)"            ->  true
//   "!(&(f,t))"             ->  true

/*
    Approach: a stack; evaluate a group when its bracket closes

    - The innermost brackets have to be evaluated first. When reading from left to
      right, a ')' always closes the innermost open group. So keep everything on a
      stack until a ')' arrives.
    - At ')': pop the values down to the '('. It is enough to remember whether a
      't' and whether an 'f' was among them:
        &  is false if there was an 'f'
        |  is true if there was a 't'
        !  is true if its only value was 'f'
      Then pop the '(' and the operator below it, and push the result as a normal
      value for the group around it.
    - Commas carry no information and are skipped.
    - No DP is needed: every part of the string is evaluated exactly once.

    Algorithm Steps
    ----------------
    1. For each character c: skip ','; push everything else except ')'.
    2. For ')': pop values until '(' and note the ones seen; pop '('; pop the
       operator; push 't' or 'f'.
    3. The single character left on the stack is the answer.

    Time Complexity: O(n) - each character is pushed and popped at most once
    Space Complexity: O(n) - the stack
*/
bool parseBoolExpr(const string& expression) {
  stack<char> st;
  for (char c : expression) {
    if (c == ',') continue;
    if (c != ')') {
      st.push(c);
      continue;
    }
    bool hasTrue = false, hasFalse = false;
    while (st.top() != '(') {
      if (st.top() == 't') hasTrue = true;
      else hasFalse = true;
      st.pop();
    }
    st.pop();  // '('
    char op = st.top();
    st.pop();
    bool value = op == '&' ? !hasFalse : op == '|' ? hasTrue : hasFalse;  // '!' has one value
    st.push(value ? 't' : 'f');
  }
  return st.top() == 't';
}

int main() {
  cout << boolalpha;
  for (string s : {"&(|(f))", "|(f,f,f,t)", "!(&(f,t))", "|(&(t,f,t),!(t))"})
    cout << s << ": " << parseBoolExpr(s) << endl;
  // false, true, true, false
  return 0;
}

/*
    ==========================================================================
    DRY RUN: "!(&(f,t))"   (answer = true)
    ==========================================================================

    The stack is written from the bottom to the top.

    --------------------------------------------------------------------------
    read ! ( & ( f , t
      push         all but the comma       stack = ! ( & ( f t
    --------------------------------------------------------------------------
    read )
      pop values   t, f                    hasTrue, hasFalse
      pop          ( and the operator &
      evaluate     & with an f in it -> false
      push f                               stack = ! ( f
    --------------------------------------------------------------------------
    read )
      pop values   f                       hasFalse
      pop          ( and the operator !
      evaluate     !f -> true
      push t                               stack = t
    --------------------------------------------------------------------------
    RETURN true
*/
