const LESSONS=[
{id:'nhap-xuat',t:'Nhập xuất và biến',body:`<h4>Chương trình đầu tiên</h4>
<p>Mọi chương trình C++ bắt đầu từ hàm <code>main</code>. Dùng <code>cin</code> để đọc dữ liệu và <code>cout</code> để in kết quả.</p>
<pre>#include &lt;iostream&gt;
using namespace std;
int main(){
  int a, b;
  cin &gt;&gt; a &gt;&gt; b;
  cout &lt;&lt; a + b &lt;&lt; endl;
}</pre>
<h4>Các kiểu dữ liệu thường dùng</h4>
<p><code>int</code>: số nguyên đến khoảng 2,1·10<sup>9</sup>. <code>long long</code>: đến khoảng 9,2·10<sup>18</sup>. <code>double</code>: số thực. <code>char</code>: một ký tự. <code>string</code>: xâu. <code>bool</code>: đúng/sai.</p>
<p>Phép chia hai số nguyên cho kết quả nguyên (7 / 2 = 3), phần dư lấy bằng <code>%</code> (7 % 2 = 1).</p>`,
mcq:[['Câu lệnh nào đọc số nguyên x từ bàn phím?',['cin >> x;','cout >> x;','cin << x;','input(x);'],0,'cin đi với toán tử >>.'],
['Kiểu dữ liệu nào phù hợp để lưu số nguyên 5·10^10?',['int','long long','short','char'],1,'int chỉ tới khoảng 2,1·10^9, long long đủ lớn.'],
['Với int a = 7, b = 2; biểu thức a / b có giá trị?',['3.5','3','4','2'],1,'Chia hai số nguyên cho kết quả nguyên, phần thập phân bị bỏ.']],
code:{t:'Tổng hai số',q:'Đọc hai số nguyên a, b và in ra tổng a + b. Chú ý a, b có thể lên tới 10^9.',fmt:'Input: một dòng chứa a và b. Output: a + b.',tests:[{i:'1 2',o:'3'},{i:'-5 5',o:'0'},{i:'1000000000 1000000000',o:'2000000000'},{i:'0 0',o:'0'}]}},
{id:'dieu-kien',t:'Câu lệnh điều kiện',body:`<h4>if / else</h4>
<p>Chương trình rẽ nhánh theo điều kiện. Điều kiện nằm trong ngoặc tròn, thân lệnh nằm trong ngoặc nhọn.</p>
<pre>int x;
cin &gt;&gt; x;
if (x &gt; 0) cout &lt;&lt; "duong";
else if (x &lt; 0) cout &lt;&lt; "am";
else cout &lt;&lt; "khong";</pre>
<h4>Toán tử so sánh và logic</h4>
<p>So sánh: <code>== != &lt; &gt; &lt;= &gt;=</code>. Logic: <code>&amp;&amp;</code> (và), <code>||</code> (hoặc), <code>!</code> (phủ định). Số chẵn thoả <code>x % 2 == 0</code>.</p>`,
mcq:[['Điều kiện x % 2 == 0 kiểm tra điều gì?',['x lẻ','x chẵn','x chia hết cho 3','x dương'],1,'Chia 2 dư 0 nghĩa là x chẵn.'],
['Toán tử "và" logic trong C++ là?',['&','&&','||','!'],1,'&& là và, || là hoặc, ! là phủ định.'],
['int x = 5; if (x > 3) cout << "A"; else cout << "B"; in ra gì?',['A','B','AB','Lỗi biên dịch'],0,'5 > 3 đúng nên chạy nhánh if.']],
code:{t:'Chẵn hay lẻ',q:'Đọc số nguyên n. In "chan" nếu n chẵn, ngược lại in "le".',fmt:'Input: một số nguyên n (có thể âm). Output: chan hoặc le.',tests:[{i:'4',o:'chan'},{i:'7',o:'le'},{i:'0',o:'chan'},{i:'-3',o:'le'}]}},
{id:'vong-lap',t:'Vòng lặp',body:`<h4>for và while</h4>
<p><code>for</code> dùng khi biết trước số lần lặp, <code>while</code> dùng khi lặp đến khi điều kiện sai, <code>do...while</code> luôn chạy thân ít nhất một lần.</p>
<pre>long long s = 0;
for (int i = 1; i &lt;= 5; i++) {
  s += i;
}
cout &lt;&lt; s;   // 15</pre>
<h4>Lưu ý</h4>
<p>Tổng có thể vượt giới hạn của <code>int</code>, hãy dùng <code>long long</code> khi cần. Dùng <code>break</code> để thoát vòng lặp, <code>continue</code> để bỏ qua lượt hiện tại.</p>`,
mcq:[['for (int i = 0; i < 5; i++) lặp bao nhiêu lần?',['4','5','6','Vô hạn'],1,'i nhận các giá trị 0, 1, 2, 3, 4.'],
['Vòng lặp nào luôn chạy thân ít nhất một lần?',['for','while','do...while','range-for'],2,'do...while kiểm tra điều kiện sau khi chạy thân.'],
['int s = 0; for (int i = 1; i <= 4; i++) s += i; cout << s; in ra?',['4','10','24','6'],1,'1 + 2 + 3 + 4 = 10.']],
code:{t:'Tổng từ 1 đến n',q:'Đọc số nguyên dương n và in ra tổng 1 + 2 + ... + n.',fmt:'Input: một số n (1 ≤ n ≤ 10^5). Output: tổng.',tests:[{i:'5',o:'15'},{i:'1',o:'1'},{i:'100',o:'5050'},{i:'100000',o:'5000050000'}]}},
{id:'mang',t:'Mảng',body:`<h4>Khai báo và duyệt mảng</h4>
<p>Mảng lưu nhiều phần tử cùng kiểu, chỉ số bắt đầu từ 0.</p>
<pre>int n;
cin &gt;&gt; n;
int a[100];
for (int i = 0; i &lt; n; i++) cin &gt;&gt; a[i];
int mx = a[0];
for (int i = 1; i &lt; n; i++)
  if (a[i] &gt; mx) mx = a[i];
cout &lt;&lt; mx;</pre>
<h4>Cẩn thận</h4>
<p>Truy cập ngoài phạm vi mảng (ví dụ <code>a[100]</code> khi mảng có 100 phần tử) là hành vi không xác định, thường gây lỗi runtime.</p>`,
mcq:[['Mảng int a[5] có các chỉ số hợp lệ là?',['1..5','0..4','0..5','1..4'],1,'Chỉ số bắt đầu từ 0 nên hợp lệ là 0..4.'],
['Cách khai báo mảng 100 số nguyên?',['int a(100);','int a[100];','array a = 100;','int[100] a;'],1,'Cú pháp: kiểu tên[kích thước];'],
['Truy cập a[10] khi mảng chỉ có 5 phần tử gây ra?',['Luôn báo lỗi biên dịch','Hành vi không xác định, có thể crash','Mảng tự mở rộng','Luôn trả về 0'],1,'C++ không kiểm tra biên mảng.']],
code:{t:'Giá trị lớn nhất',q:'Đọc n rồi n số nguyên, in ra giá trị lớn nhất.',fmt:'Dòng 1: n (1 ≤ n ≤ 100). Dòng 2: n số nguyên. Output: số lớn nhất.',tests:[{i:'3\n1 5 2',o:'5'},{i:'1\n-7',o:'-7'},{i:'4\n-3 -1 -8 -2',o:'-1'},{i:'5\n2 2 2 2 2',o:'2'}]}},
{id:'ham',t:'Hàm',body:`<h4>Định nghĩa và gọi hàm</h4>
<p>Hàm giúp tách chương trình thành các phần nhỏ, dùng <code>return</code> để trả về giá trị.</p>
<pre>long long giaithua(int n) {
  long long r = 1;
  for (int i = 2; i &lt;= n; i++) r *= i;
  return r;
}</pre>
<h4>Tham trị và tham chiếu</h4>
<p>Mặc định tham số được truyền theo giá trị (bản sao), thay đổi trong hàm không ảnh hưởng biến gốc. Thêm <code>&amp;</code> để truyền tham chiếu:</p>
<pre>void tang(int &amp;a) { a++; }</pre>`,
mcq:[['void f(int &a){ a++; } rồi gọi f(x) với x = 1. Sau đó x bằng?',['1','2','Lỗi','0'],1,'Tham chiếu nên f thay đổi trực tiếp x.'],
['Hàm nhận tham số theo giá trị có làm thay đổi biến gốc không?',['Có','Không','Chỉ với int','Chỉ với mảng'],1,'Hàm chỉ làm việc trên bản sao.'],
['Từ khoá nào trả giá trị về từ hàm?',['give','return','out','yield'],1,'return kết thúc hàm và trả giá trị.']],
code:{t:'Giai thừa',q:'Viết hàm tính n! và in kết quả với n cho trước.',fmt:'Input: một số n (0 ≤ n ≤ 20). Output: n!.',tests:[{i:'0',o:'1'},{i:'5',o:'120'},{i:'10',o:'3628800'},{i:'20',o:'2432902008176640000'}]}},
{id:'string-vector',t:'Xâu ký tự và vector',body:`<h4>string</h4>
<p><code>string</code> lưu xâu ký tự. <code>s.size()</code> là độ dài, <code>s[i]</code> là ký tự thứ i (từ 0). Có thể đảo xâu bằng <code>reverse</code>.</p>
<pre>#include &lt;bits/stdc++.h&gt;
using namespace std;
int main(){
  string s;
  cin &gt;&gt; s;
  reverse(s.begin(), s.end());
  cout &lt;&lt; s;
}</pre>
<h4>vector</h4>
<p><code>vector&lt;int&gt; v;</code> là mảng tự co giãn. <code>v.push_back(x)</code> thêm vào cuối, <code>v.size()</code> là số phần tử, <code>sort(v.begin(), v.end())</code> để sắp xếp.</p>`,
mcq:[['s.size() với s là string trả về?',['Độ dài xâu','Địa chỉ của s','Ký tự đầu tiên','Luôn là 0'],0,'size() cho số ký tự của xâu.'],
['Thêm phần tử x vào cuối vector v bằng?',['v.add(x)','v.push_back(x)','v.append(x)','v.insert(x)'],1,'push_back thêm vào cuối vector.'],
['string s = "abc"; cout << s[1]; in ra?',['a','b','c','abc'],1,'Chỉ số bắt đầu từ 0 nên s[1] là b.']],
code:{t:'Đảo xâu',q:'Đọc một xâu không chứa dấu cách và in ra xâu đảo ngược.',fmt:'Input: một xâu gồm chữ cái thường (độ dài ≤ 100). Output: xâu đảo ngược.',tests:[{i:'abc',o:'cba'},{i:'a',o:'a'},{i:'racecar',o:'racecar'},{i:'hello',o:'olleh'}]}}
];
