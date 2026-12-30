(SMP=56 bash run.sh oneplus upcoming xiaomi iqoo; touch d1) & (SMP=56 bash run.sh budget oppo battery; touch d2) & wait
N="iqoo oneplus upcoming xiaomi budget oppo battery"; v/bin/python compose.py $N; v/bin/python sheet.py /tmp/r3d $(for i in $N; do echo ${i}_f.png; done)
